"use client";

import Link from "next/link";
import { useSavedDemoReport } from "../../demo/saved-demo-report";
import SavedMerchantReport from "../../saved-merchant-report";
import DeleteSavedReport from "../delete-saved-report";

export default function SavedDemoReportView({ userId }: { userId: string }) {
  const { report, loading, unavailable } = useSavedDemoReport(userId);
  if (report) {
    return (
      <SavedMerchantReport aiReport={null} evidence={report} backHref="/saved-reports" contacts={null}
        actions={<DeleteSavedReport name={report.merchant.name} userId={userId} returnToList />}
      />
    );
  }

  return (
    <section className="saved-reports">
      <h1>Saved demo report</h1>
      <p className="intro">
        {loading ? "Loading saved report…" : unavailable
          ? "This browser’s saved report is unavailable."
          : "Save the report in Try the demo to open it here."}
      </p>
      <Link href="/saved-reports">Back to saved reports</Link>
    </section>
  );
}
