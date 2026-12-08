import { getAuth } from "../../../auth";

function handle(request: Request) {
  const auth = getAuth();
  if (!auth) return Response.json({ message: "Accounts are unavailable. Check the server configuration." }, { status: 503 });
  return auth.handler(request);
}

export { handle as GET, handle as POST };
