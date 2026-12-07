import { allowsSavedReports, hasSavedReportStorage, reportSnapshotSchema, saveReport } from "../../saved-report-store";

export async function POST(request: Request) {
  const host = request.headers.get("host");
  if (!allowsSavedReports(host)) {
    return Response.json({ error: "Saved reports are available in local development." }, { status: 404 });
  }

  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(`${new URL(request.url).protocol}//${host}`).origin) {
    return Response.json({ error: "Save the report from the local MarketPilot AI app." }, { status: 403 });
  }

  const parsed = reportSnapshotSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: "This live report could not be validated for saving." }, { status: 400 });
  }

  if (!hasSavedReportStorage()) {
    return Response.json({ error: "Set MONGODB_URI on the development server to save reports." }, { status: 503 });
  }

  try {
    const id = await saveReport(parsed.data);
    return Response.json({ id });
  } catch {
    return Response.json({ error: "The report could not be saved to MongoDB. Try again." }, { status: 503 });
  }
}
