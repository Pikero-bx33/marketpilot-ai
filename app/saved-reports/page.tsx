import Link from "next/link";
import { headers } from "next/headers";
import { formatResearchDate } from "../report-layout";
import { allowsSavedReports, hasSavedReportStorage, listSavedReports } from "../saved-report-store";
import BrowserSavedReports from "./browser-saved-reports";
import DeleteSavedReport from "./delete-saved-report";

export const dynamic = "force-dynamic";

export default async function SavedReportsPage() {
  const localDevelopment = process.env.NODE_ENV === "development" && allowsSavedReports((await headers()).get("host"));

  const configured = localDevelopment && hasSavedReportStorage();
  const reports = configured ? await listSavedReports().catch(() => null) : null;

  return (
    <div className="saved-reports">
      <h1>Saved reports</h1>
      <BrowserSavedReports />
      {localDevelopment && (
        <section aria-labelledby="local-saved-reports">
          <h2 id="local-saved-reports">Saved live reports</h2>
          {!configured ? (
            <p className="intro">Set MONGODB_URI on the development server to save live reports.</p>
          ) : !reports ? (
            <p className="field-error" role="alert">Saved reports could not be loaded from MongoDB. Try refreshing.</p>
          ) : !reports.length ? (
            <p className="intro">No live reports saved yet. <Link href="/">Research a merchant</Link> to get started.</p>
          ) : (
            <ul className="surface saved-report-list">
              {reports.map(({ _id, report }) => (
                <li key={_id}>
                  <Link href={`/saved-reports/${_id}`}>{report.merchantName}</Link>
                  <div className="saved-report-row-actions">
                    <time dateTime={report.researchedAt}>{formatResearchDate(report.researchedAt)}</time>
                    <DeleteSavedReport name={report.merchantName} liveReportId={_id} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </div>
  );
}
