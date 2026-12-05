"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { marketplaceEvidence, markets, merchant, qualification, type GeneratedReport } from "./merchant-evidence";

const generationError = "The AI report could not be generated. Try again or run the sample report.";

export default function MerchantResearch() {
  const [name, setName] = useState(merchant.name);
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");
  const [report, setReport] = useState<"sample" | GeneratedReport | null>(null);
  const [generating, setGenerating] = useState(false);
  const [aiError, setAiError] = useState("");
  const titleRef = useRef<HTMLHeadingElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const hasOpenedReport = useRef(false);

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
    if (generating) return;
    setAiError("");

    if (name.toLowerCase().replace(/\s+/g, "") !== "jeuxvideodunet") {
      setError("Saved evidence is available only for Jeux Video Du Net.");
      nameRef.current?.focus();
      return;
    }

    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    if (!(submitter instanceof HTMLButtonElement) || submitter.value !== "ai") {
      setReport("sample");
      return;
    }

    setGenerating(true);
    try {
      const response = await fetch("/api/ai-report", { method: "POST" });
      const result = await response.json() as { report?: GeneratedReport; error?: string };
      if (!response.ok || !result.report) {
        setAiError(result.error || generationError);
        return;
      }
      setReport(result.report);
    } catch {
      setAiError(generationError);
    } finally {
      setGenerating(false);
    }
  }

  if (!report) {
    return (
      <div className="research">
        <h1>Research a merchant</h1>
        <p className="intro">
          Review marketplace evidence and prepare your next sales conversation.
        </p>

        <form className="surface merchant-form" onSubmit={runReport}>
          <div className="field">
            <label htmlFor="merchant-name">Merchant name</label>
            <input
              ref={nameRef}
              id="merchant-name"
              name="merchant"
              value={name}
              required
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
              disabled={generating}
              onChange={(event) => setUrl(event.target.value)}
              aria-describedby="sample-note"
            />
          </div>

          <div className="report-actions">
            <button className="primary-button" type="submit" value="sample" disabled={generating}>
              Run sample report <span aria-hidden="true">→</span>
            </button>
            <button className="secondary-button" type="submit" value="ai" disabled={generating}>
              Generate AI report
            </button>
          </div>

          {generating && <p className="sample-note" role="status">Generating AI report from saved evidence…</p>}
          {aiError && <p className="field-error" role="alert">{aiError}</p>}

          <p className="sample-note" id="sample-note">
            Uses saved evidence for {merchant.name}. The optional URL stays in the form.
          </p>
        </form>
      </div>
    );
  }

  const aiReport = report === "sample" ? null : report;

  return (
    <article className="report" aria-labelledby="merchant-title">
      <button className="back-button" type="button" onClick={() => setReport(null)}>
        <span aria-hidden="true">←</span> Back to merchant form
      </button>

      <header className="report-header">
        <div>
          <h1 id="merchant-title" ref={titleRef} tabIndex={-1}>{merchant.name}</h1>
          <p className="intro">{merchant.legalName} · France</p>
        </div>
        <div className="report-meta">
          <span className="pill sample-pill">{aiReport ? "AI report · saved evidence" : "Sample report"}</span>
          <span>{aiReport ? "Evidence checked · " : "Saved evidence · "}<time dateTime={merchant.checked}>{merchant.checkedLabel}</time></span>
        </div>
      </header>

      <section className="recommendation" aria-labelledby="recommendation">
        <div>
          <p className="section-label">Preliminary recommendation</p>
          <h2 id="recommendation">{aiReport?.recommendation ?? "Worth a discovery conversation"}</h2>
          {aiReport ? (
            <ul className="recommendation-findings">
              {marketplaceEvidence.filter(({ id }) => aiReport.findingIds.includes(id)).map(({ id, name, finding, sources }) => (
                <li key={id}>
                  <p><strong>{name}.</strong> {finding}</p>
                  <ul className="source-links">
                    {sources.map(({ id, label, url }) => (
                      <li key={id}><a href={url}>{label} <span aria-hidden="true">↗</span></a></li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          ) : (
            <>
              <p>
                Saved console offers indicate a gaming and tech catalogue fit for a fictional
                dropshipping offer. Confirm integration capacity and supplier interest in discovery.
              </p>
              <a href={marketplaceEvidence[0].sources[0].url}>Cdiscount console offer <span aria-hidden="true">↗</span></a>
            </>
          )}
        </div>
      </section>

      <div className="report-grid">
        <div className="surface report-card">
          <section aria-labelledby="qualification">
            <h2 id="qualification">Qualification</h2>
            <dl className="data-rows">
              {qualification.map(({ label, status }) => (
                <div className="data-row" key={label}>
                  <dt>{label}</dt>
                  <dd className={status === "Met" ? "pill met-pill" : "pill unknown-pill"}>{status}</dd>
                </div>
              ))}
            </dl>
            <p className="small-note">The company’s founding date does not establish how long it has sold online.</p>
          </section>

          <section className="card-divider" aria-labelledby="company-identity">
            <h2 id="company-identity">Company identity</h2>
            <dl className="data-rows identity-rows">
              <div className="data-row"><dt>Legal entity</dt><dd>{merchant.legalName}</dd></div>
              <div className="data-row"><dt>SIREN</dt><dd>{merchant.siren}</dd></div>
              <div className="data-row"><dt>Current headquarters SIRET</dt><dd>{merchant.siret}</dd></div>
              <div className="data-row"><dt>Founded</dt><dd>{merchant.founded}</dd></div>
            </dl>
            <a href={merchant.registry}>Official company register <span aria-hidden="true">↗</span></a>
          </section>
        </div>

        <div className="surface report-card">
          <section aria-labelledby="marketplace-evidence">
            <h2 id="marketplace-evidence">Marketplace evidence</h2>
            <ul className="evidence-rows">
              {marketplaceEvidence.map(({ name, countries, status }) => (
                <li className="evidence-row" key={name}>
                  <div>
                    <span className="evidence-name">{name}</span>
                    <span className="evidence-countries">{countries}</span>
                  </div>
                  <span className={status.includes("observed") ? "pill met-pill" : "pill unknown-pill"}>{status}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="card-divider" aria-labelledby="markets">
            <h2 id="markets">Markets with evidence</h2>
            <ul className="market-list">
              {markets.map(({ name, source }) => (
                <li key={name}><a className="market-link" href={source}>{name} <span aria-hidden="true">↗</span></a></li>
              ))}
            </ul>
            <p className="small-note">Offer listings support these markets. Transaction history is unknown.</p>
          </section>
        </div>
      </div>

      <details className="surface sources">
        <summary>View sources and findings</summary>
        <ul className="source-list">
          {marketplaceEvidence.map(({ name, finding, sources }) => (
            <li key={name}>
              <h3>{name}</h3>
              <p>{finding}</p>
              <ul className="source-links">
                {sources.map(({ label, url }) => (
                  <li key={url}><a href={url}>{label} <span aria-hidden="true">↗</span></a></li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </details>

      <section className="surface next-action" aria-labelledby="next-action">
        <h2 id="next-action">Next sales action</h2>
        <p className="discovery-question">
          {aiReport?.discoveryQuestion ?? "Would JVO test a small range of gaming accessories on an existing channel?"}
        </p>
        <p className="small-note">Use this question in a human-reviewed discovery conversation.</p>
      </section>
    </article>
  );
}
