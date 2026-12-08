import Link from "next/link";
import { notFound } from "next/navigation";
import LiveMerchantReport from "../../live-merchant-report";
import { findSavedReport } from "../../saved-report-store";
import { requireSession } from "../../session";
import DeleteSavedReport from "../delete-saved-report";

export default async function SavedLiveReportPage({ params }: PageProps<"/saved-reports/[id]">) {
  const session = await requireSession();
  const { id } = await params;
  const report = await findSavedReport(session.user.id, id).catch(() => "unavailable" as const);

  if (!report) notFound();
  if (report === "unavailable") {
    return (
      <section>
        <h1>Saved report unavailable</h1>
        <p className="intro">The report could not be loaded. Try refreshing.</p>
        <Link className="back-button" href="/saved-reports">Back to saved reports</Link>
      </section>
    );
  }

  return (
    <LiveMerchantReport report={report} backHref="/saved-reports"
      actions={<DeleteSavedReport name={report.merchantName} liveReportId={id} returnToList />}
    />
  );
}
