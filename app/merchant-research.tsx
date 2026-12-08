"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { merchant } from "./merchant-evidence";
import LiveMerchantReport from "./live-merchant-report";
import SaveLiveReport from "./save-live-report";
import type { LiveReport } from "./live-report";

const researchError = "Live research could not be completed. Try again or check the merchant details.";

export default function MerchantResearch({
  initialName = "",
  initialUrl = "",
  marketReturnHref,
}: { initialName?: string; initialUrl?: string; marketReturnHref?: string }) {
  const [name, setName] = useState(initialName);
  const [url, setUrl] = useState(initialUrl);
  const [report, setReport] = useState<LiveReport | null>(null);
  const [researching, setResearching] = useState(false);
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
    if (researching) return;
    setReportError("");

    setResearching(true);
    try {
      const response = await fetch("/api/live-report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, url }),
      });
      const result = await response.json() as { report?: LiveReport; error?: string };
      if (!response.ok || !result.report) {
        setReportError(result.error || researchError);
        return;
      }
      setReport(result.report);
    } catch {
      setReportError(researchError);
    } finally {
      setResearching(false);
    }
  }

  if (!report) {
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
              placeholder={merchant.name}
              value={name}
              required
              maxLength={160}
              disabled={researching}
              onChange={(event) => setName(event.target.value)}
            />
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
              disabled={researching}
              onChange={(event) => setUrl(event.target.value)}
            />
          </div>

          <div className="report-actions">
            <button className="primary-button" type="submit" disabled={researching}>
              Research live
            </button>
          </div>

          {researching && <p className="sample-note" role="status">Searching the web for merchant evidence…</p>}
          {reportError && <p className="field-error" role="alert">{reportError}</p>}
        </form>
      </div>
    );
  }

  return (
    <LiveMerchantReport
      report={report}
      titleRef={titleRef}
      onBack={() => setReport(null)}
      actions={<>{returnToMarket}{process.env.NODE_ENV === "development" && <SaveLiveReport report={report} />}</>}
    />
  );
}
