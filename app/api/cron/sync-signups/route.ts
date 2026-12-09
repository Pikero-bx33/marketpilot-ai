import { createHash, timingSafeEqual } from "node:crypto";
import { syncSignups } from "../../../notion/signup-sync";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

function hash(value: string) {
  return createHash("sha256").update(value).digest();
}

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  const authorization = request.headers.get("authorization");
  if (!secret || !authorization || !timingSafeEqual(hash(authorization), hash(`Bearer ${secret}`))) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }

  const outcome = await syncSignups();
  if (outcome.status !== "complete" && outcome.status !== "already_running") {
    console.error("signup_sync", outcome);
  } else {
    console.info("signup_sync", outcome);
  }
  return Response.json(outcome, {
    status: outcome.status === "complete" || outcome.status === "already_running" ? 200 : 503,
    headers: { "Cache-Control": "no-store" },
  });
}
