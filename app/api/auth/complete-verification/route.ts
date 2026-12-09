import { z } from "zod";
import { getAuth } from "../../../auth";

const input = z.object({ token: z.string().min(1).max(2048) });

export async function POST(request: Request) {
  if (request.headers.get("content-type")?.split(";")[0] !== "application/json") {
    return Response.json({ error: "invalid_link" }, { status: 400 });
  }
  const parsed = input.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "invalid_link" }, { status: 400 });

  try {
    const auth = await getAuth();
    if (!auth) return Response.json({ error: "unavailable" }, { status: 503 });

    const result = await auth.api.verifyEmail({ query: parsed.data, headers: request.headers, asResponse: true });
    if (result.ok) return Response.json({ verified: true });
    if (result.status < 500) return Response.json({ error: "invalid_link" }, { status: 400 });
  } catch {
    // Return a fixed error without reporting the token or request.
  }
  return Response.json({ error: "unavailable" }, { status: 503 });
}
