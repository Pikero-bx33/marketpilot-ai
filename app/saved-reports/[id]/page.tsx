import Link from "next/link";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import LiveMerchantReport from "../../live-merchant-report";
import { allowsSavedReports, findSavedReport, hasSavedReportStorage } from "../../saved-report-store";
import DeleteSavedReport from "../delete-saved-report";

export const dynamic = "force-dynamic";

export default async function SavedReportPage({ params }: PageProps<"/saved-reports/[id]">) {
  if (!allowsSavedReports((await headers()).get("host"))) notFound();

  const { id } = await params;
  if (!hasSavedReportStorage()) {
    return <p className="intro">Set MONGODB_URI on the development server to open saved reports.</p>;
  }

  const result = await findSavedReport(id).catch(() => "unavailable" as const);
  if (result === "unavailable") {
    return (
      <section>
        <h1>Saved report unavailable</h1>
        <p className="intro">The report could not be read from MongoDB. Try refreshing.</p>
        <Link className="back-button" href="/saved-reports">Back to saved reports</Link>
      </section>
    );
  }
  if (!result) notFound();

  return (
    <LiveMerchantReport report={result} backHref="/saved-reports"
      actions={<DeleteSavedReport name={result.merchantName} liveReportId={id} returnToList />}
    />
  );
}
