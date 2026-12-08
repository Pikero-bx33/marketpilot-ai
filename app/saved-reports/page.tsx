import Link from "next/link";
import { formatResearchDate } from "../report-layout";
import { listSavedReports } from "../saved-report-store";
import { requireSession } from "../session";
import BrowserSavedReports from "./browser-saved-reports";
import DeleteSavedReport from "./delete-saved-report";

export default async function SavedReportsPage() {
  const session = await requireSession();
  const reports = await listSavedReports(session.user.id).catch(() => null);

  return (
    <div className="saved-reports">
      <h1>Saved reports</h1>
      <section aria-labelledby="account-saved-reports">
        <h2 id="account-saved-reports">Saved live reports</h2>
        {!reports ? (
          <p className="field-error" role="alert">Saved live reports could not be loaded. Try refreshing.</p>
        ) : reports.length ? (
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
        ) : (
          <p className="intro">No live reports saved yet. <Link href="/">Research a merchant</Link> to get started.</p>
        )}
      </section>
      <BrowserSavedReports userId={session.user.id} />
    </div>
  );
}
