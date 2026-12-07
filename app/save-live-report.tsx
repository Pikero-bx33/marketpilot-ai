"use client";

import Link from "next/link";
import { useState } from "react";
import type { LiveReport } from "./live-report";

export default function SaveLiveReport({ report }: { report: LiveReport }) {
  const [savedId, setSavedId] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function save() {
    setSaving(true);
    setError("");

    try {
      const response = await fetch("/api/saved-reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(report),
      });
      const result = await response.json() as { id?: string; error?: string };
      if (!response.ok || !result.id) {
        setError(result.error || "The report could not be saved. Try again.");
        return;
      }
      setSavedId(result.id);
    } catch {
      setError("The report could not be saved. Try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="save-report-control">
      {savedId ? (
        <p role="status">Report saved. <Link href={`/saved-reports/${savedId}`}>Open saved report</Link></p>
      ) : (
        <button className="secondary-button" type="button" onClick={save} disabled={saving}>
          {saving ? "Saving report…" : "Save report"}
        </button>
      )}
      {error && <p className="field-error" role="alert">{error}</p>}
    </div>
  );
}
