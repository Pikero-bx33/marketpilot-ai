"use client";

import Link from "next/link";
import { useState } from "react";
import { saveDemoReport, useSavedDemoReport } from "./saved-demo-report";

export default function SaveDemoReport({ userId }: { userId: string }) {
  const { report } = useSavedDemoReport(userId);
  const [failed, setFailed] = useState(false);

  function save() {
    try {
      saveDemoReport(userId);
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }

  return (
    <div className="save-report-control">
      {report ? (
        <p role="status">Saved in this browser. <Link href="/saved-reports/demo">Open saved report</Link></p>
      ) : (
        <button className="secondary-button" type="button" onClick={save}>Save report</button>
      )}
      {failed && !report && <p className="field-error" role="alert">This browser could not save the report. Try again.</p>}
    </div>
  );
}
