"use client";

import Link from "next/link";
import { useSavedDemoReport } from "../demo/saved-demo-report";
import DeleteSavedReport from "./delete-saved-report";

export default function BrowserSavedReports({ userId }: { userId: string }) {
  const { report, loading, unavailable } = useSavedDemoReport(userId);

  return (
    <section aria-labelledby="browser-saved-reports">
      <h2 id="browser-saved-reports">Saved in this browser</h2>
      {loading ? <p className="small-note">Loading saved reports…</p> : unavailable ? (
        <p className="field-error" role="alert">This browser’s saved reports are unavailable.</p>
      ) : report ? (
        <ul className="surface saved-report-list">
          <li>
            <Link href="/saved-reports/demo">{report.merchant.name}</Link>
            <div className="saved-report-row-actions">
              <time dateTime={report.merchant.checked}>{report.merchant.checkedLabel}</time>
              <DeleteSavedReport name={report.merchant.name} userId={userId} />
            </div>
          </li>
        </ul>
      ) : (
        <p className="intro">No demo report saved yet. <Link href="/demo">Try the demo</Link> to save one.</p>
      )}
    </section>
  );
}
