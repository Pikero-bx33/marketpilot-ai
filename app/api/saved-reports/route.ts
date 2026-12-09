import { getAuthBaseURL } from "../../auth";
import { deleteSavedReport, reportSnapshotSchema, savedReportIdSchema, saveReport } from "../../saved-report-store";
import { verifySession } from "../../session";

async function reportOwner(request: Request) {
  const session = await verifySession(request.headers);
  if (!session) return Response.json({ error: "Sign in to continue." }, { status: 401 });

  const origin = request.headers.get("origin");
  const baseURL = getAuthBaseURL();
  if (origin && (!baseURL || origin !== new URL(baseURL).origin)) {
    return Response.json({ error: "Manage saved reports from the MarketPilot AI app." }, { status: 403 });
  }
  return session.user.id;
}

export async function POST(request: Request) {
  const userId = await reportOwner(request);
  if (userId instanceof Response) return userId;

  const parsed = reportSnapshotSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: "This live report could not be validated for saving." }, { status: 400 });
  }

  try {
    return Response.json({ id: await saveReport(userId, parsed.data) });
  } catch {
    return Response.json({ error: "The report could not be saved. Try again." }, { status: 503 });
  }
}

export async function DELETE(request: Request) {
  const userId = await reportOwner(request);
  if (userId instanceof Response) return userId;

  const body = await request.json().catch(() => null);
  const id = savedReportIdSchema.safeParse(body?.id);
  if (!id.success) return Response.json({ error: "The saved report ID is invalid." }, { status: 400 });

  try {
    if (await deleteSavedReport(userId, id.data)) return new Response(null, { status: 204 });
    return Response.json({ error: "Saved report unavailable." }, { status: 404 });
  } catch {
    return Response.json({ error: "The report could not be deleted. Try again." }, { status: 503 });
  }
}
