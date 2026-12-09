import { getAuth } from "../../../auth";

async function handle(request: Request) {
  const auth = await getAuth();
  if (!auth) return Response.json({ message: "Accounts are unavailable. Check the server configuration." }, { status: 503 });
  return auth.handler(request);
}

export { handle as GET, handle as POST };
