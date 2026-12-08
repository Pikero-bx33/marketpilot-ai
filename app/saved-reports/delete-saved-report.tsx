"use client";

import { useRouter } from "next/navigation";
import { useId, useRef, useState } from "react";
import { deleteDemoReport } from "../demo/saved-demo-report";

export default function DeleteSavedReport({
  name, userId, liveReportId, returnToList = false,
}: {
  name: string;
  returnToList?: boolean;
} & ({ userId: string; liveReportId?: never } | { liveReportId: string; userId?: never })) {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descriptionId = useId();
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  async function confirmDelete() {
    if (deleting) return;
    setDeleting(true);
    setError("");

    try {
      if (liveReportId !== undefined) {
        const response = await fetch("/api/saved-reports", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: liveReportId }),
        });
        if (!response.ok && response.status !== 404) {
          const result = await response.json().catch(() => null) as { error?: string } | null;
          setError(result?.error || "The report could not be deleted. Try again.");
          return;
        }
      } else {
        deleteDemoReport(userId);
      }
      dialog.current?.close();
      if (returnToList) router.replace("/saved-reports");
      if (liveReportId !== undefined) router.refresh();
    } catch {
      setError("The report could not be deleted. Try again.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <>
      <button className="secondary-button delete-report-button" type="button" aria-label={`Delete saved report for ${name}`} onClick={() => {
        setError("");
        dialog.current?.showModal();
      }}>
        Delete
      </button>
      <dialog
        className="surface delete-report-dialog"
        ref={dialog}
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        onCancel={(event) => { if (deleting) event.preventDefault(); }}
      >
        <h2 id={titleId}>Delete saved report?</h2>
        <p id={descriptionId}>Remove the saved report for <strong>{name}</strong> {liveReportId ? "from your account?" : "from this browser?"}</p>
        {error && <p className="field-error" role="alert">{error}</p>}
        <div className="delete-report-actions">
          <button className="secondary-button" type="button" disabled={deleting} onClick={() => dialog.current?.close()}>
            Cancel
          </button>
          <button className="primary-button delete-report-confirm" type="button" disabled={deleting} onClick={confirmDelete}>
            {deleting ? "Deleting…" : "Delete report"}
          </button>
        </div>
      </dialog>
    </>
  );
}
