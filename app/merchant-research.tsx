"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { merchant, type GeneratedReport } from "./merchant-evidence";
import LiveMerchantReport from "./live-merchant-report";
import SaveLiveReport from "./save-live-report";
import SavedMerchantReport from "./saved-merchant-report";
import type { LiveReport } from "./live-report";

const generationError = "The AI report could not be generated. Try again or run the sample report.";

export default function MerchantResearch({
  initialName = merchant.name,
  initialUrl = "",
  marketReturnHref,
}: { initialName?: string; initialUrl?: string; marketReturnHref?: string }) {
  const [name, setName] = useState(initialName);
  const [url, setUrl] = useState(initialUrl);
  const [error, setError] = useState("");
  const [report, setReport] = useState<"sample" | GeneratedReport | LiveReport | null>(null);
  const [pendingAction, setPendingAction] = useState<"ai" | "live" | null>(null);
  const [reportError, setReportError] = useState("");
  const titleRef = useRef<HTMLHeadingElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const hasOpenedReport = useRef(false);
  const returnToMarket = marketReturnHref && (
    <Link href={marketReturnHref} className="back-button">
      <span aria-hidden="true">←</span> Back to market results
    </Link>
  );

  useEffect(() => {
    if (report) {
      hasOpenedReport.current = true;
      titleRef.current?.focus();
    } else if (hasOpenedReport.current) {
      nameRef.current?.focus();
    }
  }, [report]);

  async function runReport(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pendingAction) return;
    setReportError("");

    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    const action = submitter instanceof HTMLButtonElement ? submitter.value : "sample";

    if (action !== "live" && name.toLowerCase().replace(/\s+/g, "") !== "jeuxvideodunet") {
      setError("Saved evidence is available only for Jeux Video Du Net.");
      nameRef.current?.focus();
      return;
    }
    setError("");

    if (action !== "ai" && action !== "live") {
      setReport("sample");
      return;
    }

    const fallbackError = action === "live"
      ? "Live research could not be completed. Try again or check the merchant details."
      : generationError;
    setPendingAction(action);
    try {
      const response = action === "live"
        ? await fetch("/api/live-report", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, url }),
        })
        : await fetch("/api/ai-report", { method: "POST" });
      const result = await response.json() as { report?: GeneratedReport | LiveReport; error?: string };
      if (!response.ok || !result.report) {
        setReportError(result.error || fallbackError);
        return;
      }
      setReport(result.report);
    } catch {
      setReportError(fallbackError);
    } finally {
      setPendingAction(null);
    }
  }

  if (!report) {
    const generating = pendingAction !== null;
    return (
      <div className="research">
        {returnToMarket}
        <h1>Research a merchant</h1>
        <p className="intro">
          Review marketplace evidence and prepare your next sales conversation.
        </p>
        {!marketReturnHref && <Link className="secondary-button demo-entry" href="/demo">Try the demo</Link>}

        <form className="surface merchant-form" onSubmit={runReport}>
          <div className="field">
            <label htmlFor="merchant-name">Merchant name</label>
            <input
              ref={nameRef}
              id="merchant-name"
              name="merchant"
              value={name}
              required
              maxLength={160}
              disabled={generating}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? "merchant-error" : undefined}
              onChange={(event) => {
                setName(event.target.value);
                setError("");
              }}
            />
            {error && <p className="field-error" id="merchant-error" role="alert">{error}</p>}
          </div>

          <div className="field">
            <label htmlFor="store-url">
              Store or seller profile URL <span className="optional">(optional)</span>
            </label>
            <input
              id="store-url"
              name="store-url"
              type="url"
              placeholder="https://"
              value={url}
              maxLength={2048}
              disabled={generating}
              onChange={(event) => setUrl(event.target.value)}
              aria-describedby="sample-note"
            />
          </div>

          <div className="report-actions">
            <button className="secondary-button" type="submit" value="sample" disabled={generating}>
              Run sample report <span aria-hidden="true">→</span>
            </button>
            <button className="secondary-button" type="submit" value="ai" disabled={generating}>
              Generate AI report
            </button>
            <button className="primary-button" type="submit" value="live" disabled={generating}>
              Research live
            </button>
          </div>

          {generating && (
            <p className="sample-note" role="status">
              {pendingAction === "live" ? "Searching the web for merchant evidence…" : "Generating AI report from saved evidence…"}
            </p>
          )}
          {reportError && <p className="field-error" role="alert">{reportError}</p>}

          <p className="sample-note" id="sample-note">
            The sample and AI report use saved evidence for {merchant.name}. Live research uses the merchant name and optional URL.
          </p>
        </form>
      </div>
    );
  }

  if (typeof report === "object" && "researchedAt" in report) {
    return (
      <LiveMerchantReport
        report={report}
        titleRef={titleRef}
        onBack={() => setReport(null)}
        actions={<>{returnToMarket}{process.env.NODE_ENV === "development" && <SaveLiveReport report={report} />}</>}
      />
    );
  }

  return (
    <SavedMerchantReport
      aiReport={report === "sample" ? null : report}
      titleRef={titleRef}
      onBack={() => setReport(null)}
      actions={returnToMarket}
    />
  );
}
