import "server-only";

import { randomUUID } from "node:crypto";
import { setTimeout as delay } from "node:timers/promises";
import { MongoServerError, ObjectId, type Db } from "mongodb";
import { z } from "zod";
import { jobFunctions } from "../account-fields";
import { authUserCollection } from "../auth-collections";
import { getMongoClient } from "../mongodb";

const lockId = "notion-signup-sync";
const mongoTimeout = { timeoutMS: 5_000 };
const idProperty = "MongoDB User ID";
const signup = z.object({
  _id: z.union([z.instanceof(ObjectId), z.string().min(1)]).transform(String),
  firstName: z.string().trim().min(1).max(80),
  lastName: z.string().trim().min(1).max(80),
  email: z.email(),
  company: z.string().trim().max(160).nullish(),
  jobFunction: z.enum(jobFunctions).nullish(),
  createdAt: z.date(),
});

const dataSource = z.object({
  properties: z.object({
    [idProperty]: z.object({ type: z.literal("rich_text") }),
    "First name": z.object({ type: z.literal("title") }),
    "Last name": z.object({ type: z.literal("rich_text") }),
    Email: z.object({ type: z.literal("email") }),
    Company: z.object({ type: z.literal("rich_text") }),
    "Job function": z.object({
      type: z.literal("select"),
      select: z.object({ options: z.array(z.object({ id: z.string(), name: z.string() })) }),
    }),
    "Signup date": z.object({ type: z.literal("date") }),
  }),
});

const richText = z.array(z.object({ plain_text: z.string() })).transform((value) =>
  value.map(({ plain_text }) => plain_text).join(""));
const rows = z.object({
  results: z.array(z.object({
    id: z.uuid(),
    properties: z.object({
      [idProperty]: z.object({ rich_text: richText }),
      "First name": z.object({ title: richText }),
      "Last name": z.object({ rich_text: richText }),
      Email: z.object({ email: z.string().nullable() }),
      Company: z.object({ rich_text: richText }),
      "Job function": z.object({ select: z.object({ id: z.string() }).nullable() }),
      "Signup date": z.object({ date: z.object({ start: z.string(), end: z.string().nullable() }).nullable() }),
    }),
  })),
  next_cursor: z.string().nullable(),
  has_more: z.boolean(),
});

type NotionRow = z.infer<typeof rows>["results"][number];
type Operation = "schema" | "query" | "create" | "update";
type RunLock = { _id: string; token: string; expiresAt: Date };

class SyncError extends Error {
  constructor(
    readonly code: Operation | "duplicate_notion_id" | "deadline",
    readonly httpStatus?: number,
    readonly uncertainCreate = false,
  ) {
    super(code);
  }
}

function notionApi(token: string, signal: AbortSignal) {
  let nextCallAt = 0;
  return async (operation: Operation, path: string, method: "GET" | "POST" | "PATCH", body?: unknown) => {
    const wait = nextCallAt - Date.now();
    if (wait > 0) await delay(wait, undefined, { signal });
    if (signal.aborted) throw new SyncError("deadline");
    nextCallAt = Date.now() + 350;

    let response: Response;
    try {
      response = await fetch(`https://api.notion.com/v1/${path}`, {
        method,
        headers: {
          Authorization: `Bearer ${token}`,
          "Notion-Version": "2025-09-03",
          "Content-Type": "application/json",
        },
        body: body === undefined ? undefined : JSON.stringify(body),
        cache: "no-store",
        redirect: "error",
        signal: AbortSignal.any([signal, AbortSignal.timeout(8_000)]),
      });
    } catch {
      throw new SyncError(operation, undefined, operation === "create");
    }

    if (!response.ok) {
      await response.body?.cancel().catch(() => undefined);
      throw new SyncError(operation, response.status, operation === "create" && response.status >= 500);
    }
    if (operation === "create" || operation === "update") {
      await response.body?.cancel().catch(() => undefined);
      return;
    }
    return response.json().catch(() => { throw new SyncError(operation); });
  };
}

async function acquireLock(db: Db, token: string) {
  const now = new Date();
  try {
    await db.collection<RunLock>("marketpilot_sync_locks").updateOne(
      { _id: lockId, expiresAt: { $lte: now } },
      { $set: { token, expiresAt: new Date(now.getTime() + 120_000) } },
      { upsert: true, ...mongoTimeout },
    );
    return true;
  } catch (error) {
    if (error instanceof MongoServerError && error.code === 11000) return false;
    throw error;
  }
}

function text(value: string) {
  return value ? [{ type: "text", text: { content: value } }] : [];
}

function matches(row: NotionRow, user: z.infer<typeof signup>, jobId: string | null, signupDate: Date) {
  const fields = row.properties;
  const date = fields["Signup date"].date;
  return fields["First name"].title === user.firstName &&
    fields["Last name"].rich_text === user.lastName &&
    fields.Email.email === user.email &&
    fields.Company.rich_text === (user.company ?? "") &&
    (fields["Job function"].select?.id ?? null) === jobId &&
    date !== null && date.end === null && Date.parse(date.start) === signupDate.getTime();
}

export async function syncSignups() {
  const stats = { created: 0, updated: 0, unchanged: 0, invalid: 0 };
  const token = process.env.NOTION_API_KEY?.trim();
  const dataSourceId = z.uuid().safeParse(process.env.NOTION_DATA_SOURCE_ID?.trim());
  if (!token || !dataSourceId.success) return { status: "configuration_missing", ...stats };

  const lockToken = randomUUID();
  const signal = AbortSignal.timeout(45_000);
  let ownsLock = false;
  let holdLock = false;
  let db: Db | undefined;
  let failure: { error: string; notionStatus?: number } | undefined;
  try {
    db = (await getMongoClient())?.db();
    if (!db) return { status: "configuration_missing", ...stats };
    ownsLock = await acquireLock(db, lockToken);
    if (!ownsLock) return { status: "already_running", ...stats };

    const notion = notionApi(token, signal);
    const sourcePath = `data_sources/${dataSourceId.data}`;
    const source = dataSource.safeParse(await notion("schema", sourcePath, "GET"));
    if (!source.success) throw new SyncError("schema");
    const jobOptions = new Map(source.data.properties["Job function"].select.options.map(({ name, id }) => [name, id]));
    if (jobFunctions.some((job) => !jobOptions.has(job))) throw new SyncError("schema");

    const indexed = new Map<string, NotionRow>();
    let cursor: string | undefined;
    do {
      const page = rows.safeParse(await notion("query", `${sourcePath}/query`, "POST", {
        filter: { property: idProperty, rich_text: { is_not_empty: true } },
        page_size: 100,
        start_cursor: cursor,
      }));
      if (!page.success || (page.data.has_more && !page.data.next_cursor)) throw new SyncError("query");
      for (const row of page.data.results) {
        const id = row.properties[idProperty].rich_text;
        if (indexed.has(id)) throw new SyncError("duplicate_notion_id");
        indexed.set(id, row);
      }
      cursor = page.data.has_more ? page.data.next_cursor ?? undefined : undefined;
    } while (cursor);

    const users = db.collection(authUserCollection).find({}, {
      projection: { _id: 1, firstName: 1, lastName: 1, email: 1, company: 1, jobFunction: 1, createdAt: 1 },
      sort: { _id: 1 },
      signal,
    });
    for await (const document of users) {
      if (signal.aborted) throw new SyncError("deadline");
      const parsed = signup.safeParse(document);
      if (!parsed.success) {
        stats.invalid++;
        continue;
      }
      const user = parsed.data;
      const row = indexed.get(user._id);
      const jobId = user.jobFunction ? jobOptions.get(user.jobFunction) ?? null : null;
      // Notion date properties round-trip at minute precision.
      const signupDate = new Date(user.createdAt);
      signupDate.setUTCSeconds(0, 0);
      if (row && matches(row, user, jobId, signupDate)) {
        stats.unchanged++;
        continue;
      }

      const properties = {
        [idProperty]: { rich_text: text(user._id) },
        "First name": { title: text(user.firstName) },
        "Last name": { rich_text: text(user.lastName) },
        Email: { email: user.email },
        Company: { rich_text: text(user.company ?? "") },
        "Job function": { select: jobId ? { id: jobId } : null },
        "Signup date": { date: { start: signupDate.toISOString() } },
      };
      if (row) {
        await notion("update", `pages/${row.id}`, "PATCH", { properties });
        stats.updated++;
      } else {
        await notion("create", "pages", "POST", {
          parent: { type: "data_source_id", data_source_id: dataSourceId.data },
          properties,
        });
        stats.created++;
      }
    }
  } catch (error) {
    holdLock = error instanceof SyncError && error.uncertainCreate;
    failure = error instanceof SyncError
      ? { error: error.code, notionStatus: error.httpStatus }
      : { error: signal.aborted ? "deadline" : "database" };
  } finally {
    // Let an uncertain Notion create settle before any new run can re-query.
    if (ownsLock && !holdLock && db) {
      try {
        await db.collection<RunLock>("marketpilot_sync_locks").deleteOne({ _id: lockId, token: lockToken }, mongoTimeout);
      } catch {
        failure ??= { error: "lock_release" };
      }
    }
  }
  if (failure) return { status: "failed", ...stats, ...failure };
  if (stats.invalid) return { status: "failed", ...stats, error: "invalid_users" };
  return { status: "complete", ...stats };
}
