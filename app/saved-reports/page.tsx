import Link from "next/link";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { formatResearchDate } from "../report-layout";
import { allowsSavedReports, hasSavedReportStorage, listSavedReports } from "../saved-report-store";

export const dynamic = "force-dynamic";

export default async function SavedReportsPage() {
  if (!allowsSavedReports((await headers()).get("host"))) notFound();

  const configured = hasSavedReportStorage();
  const reports = configured ? await listSavedReports().catch(() => null) : null;

  return (
    <section className="saved-reports">
      <h1>Saved reports</h1>
      {!configured ? (
        <p className="intro">Set MONGODB_URI on the development server to use saved reports.</p>
      ) : !reports ? (
        <p className="field-error" role="alert">Saved reports could not be loaded from MongoDB. Try refreshing.</p>
      ) : !reports.length ? (
        <p className="intro">No reports saved yet. <Link href="/">Research a merchant</Link> to get started.</p>
      ) : (
        <ul className="surface saved-report-list">
          {reports.map(({ _id, report }) => (
            <li key={_id}>
              <Link href={`/saved-reports/${_id}`}>{report.merchantName}</Link>
              <time dateTime={report.researchedAt}>{formatResearchDate(report.researchedAt)}</time>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
