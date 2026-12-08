import "server-only";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { getAuth } from "./auth";

export async function verifySession(requestHeaders: Headers) {
  const auth = getAuth();
  return auth ? auth.api.getSession({ headers: requestHeaders }) : null;
}

export const getPageSession = cache(async () => verifySession(await headers()));

export async function requireSession() {
  const session = await getPageSession();
  if (!session) redirect("/sign-in");
  return session;
}

export async function apiSessionError(request: Request) {
  if (!await verifySession(request.headers)) {
    return Response.json({ error: "Sign in to continue." }, { status: 401 });
  }
}
