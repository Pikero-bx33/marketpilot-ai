"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { dropshippingCatalogue, type CatalogueCategory } from "../dropshipping-catalogue";
import type { MarketCountryOption } from "../market-countries";
import { channelLabels, demandMeasureLabels, merchantEntryPoint } from "../market-evidence";
import type { MarketResearchReport, TargetMarket } from "../market-research";
import type { Prospect } from "../prospects";
import { formatResearchDate, ReportCitations } from "../report-layout";
import ProspectResults, { type ProspectSearch } from "./prospect-results";

function CountryFindings({ market, countryName, findingProspects, onFindProspects }: {
  market: TargetMarket;
  countryName: string;
  findingProspects: boolean;
  onFindProspects: () => void;
}) {
  const { code, purchaseEvidence, demandSignals, channels, barriers } = market;
  return (
    <section className="surface report-card market-card" aria-labelledby={`country-${code}`}>
      <header className="market-card-heading">
        <h2 id={`country-${code}`}>{countryName}</h2>
        <button
          className="secondary-button"
          type="button"
          aria-label={`Find prospects in ${countryName}`}
          disabled={findingProspects}
          onClick={onFindProspects}
        >
          {findingProspects ? "Finding prospects…" : "Find prospects"}
        </button>
      </header>
      {!market.searched && <p className="small-note">This country’s search did not complete. Try again for fresh evidence.</p>}

      <section className="card-divider" aria-labelledby={`demand-${code}`}>
        <h3 id={`demand-${code}`}>Demand signals</h3>
        <p className={purchaseEvidence ? "pill met-pill" : "pill unknown-pill"}>
          {purchaseEvidence ? "Purchase evidence found" : "Unknown"}
        </p>
        {!purchaseEvidence && <p className="small-note">The available sources did not establish recent category purchases in this country.</p>}
        {demandSignals.length > 0 && (
          <ul className="market-findings">
            {demandSignals.map(({ measure, amount, period, value, sourceUrls }, index) => (
              <li key={index}>
                <strong>{demandMeasureLabels[measure]} · {amount}</strong>
                <p>{value} <span className="market-period">{period}</span></p>
                <ReportCitations urls={sourceUrls} />
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="card-divider" aria-labelledby={`channels-${code}`}>
        <h3 id={`channels-${code}`}>Sales channels</h3>
        {channels.length ? (
          <ul className="market-findings">
            {channels.map(({ kind, name, value, sourceUrls, sellers }, index) => (
              <li key={index}>
                <strong>{name}</strong>
                <p className="market-period">{channelLabels[kind]}</p>
                <p>{value}</p>
                <ReportCitations urls={sourceUrls} />
                {sellers.length > 0 && (
                  <ul className="market-sellers">
                    {sellers.map(({ value, sourceUrls }, index) => (
                      <li key={index}><strong>{value}</strong><ReportCitations urls={sourceUrls} /></li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        ) : <p className="small-note">Unknown · No relevant channel was verified.</p>}
      </section>

      <section className="card-divider" aria-labelledby={`barriers-${code}`}>
        <h3 id={`barriers-${code}`}>Barriers and gaps</h3>
        {barriers.length ? (
          <ul className="market-findings">
            {barriers.map(({ value, sourceUrls }, index) => (
              <li key={index}>
                <p>{value}</p>
                <ReportCitations urls={sourceUrls} />
              </li>
            ))}
          </ul>
        ) : <p className="small-note">No country-specific barrier was verified. Check seller terms for the channels you plan to use.</p>}
        {!merchantEntryPoint(channels) && <p className="small-note">A source that identifies individual merchants is still needed.</p>}
      </section>
    </section>
  );
}

export default function TargetMarketResearch({ countryOptions }: { countryOptions: MarketCountryOption[] }) {
  const [category, setCategory] = useState("");
  const [countries, setCountries] = useState(["", "", ""]);
  const [report, setReport] = useState<MarketResearchReport | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [prospectSearch, setProspectSearch] = useState<ProspectSearch | null>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const prospectRequest = useRef<AbortController | null>(null);

  useEffect(() => {
    if (report) title.current?.focus();
  }, [report]);

  useEffect(() => () => prospectRequest.current?.abort(), []);

  async function findProspects(country: string, category: CatalogueCategory) {
    prospectRequest.current?.abort();
    const request = new AbortController();
    prospectRequest.current = request;
    setProspectSearch({ country, status: "loading" });

    const fallback = "Prospect research could not be completed. Try again.";
    try {
      const response = await fetch("/api/prospects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ country, category }),
        signal: request.signal,
      });
      const result = await response.json() as { prospects?: Prospect[]; error?: string };
      if (request.signal.aborted) return;
      setProspectSearch(response.ok && result.prospects
        ? { country, status: "complete", prospects: result.prospects }
        : { country, status: "error", message: result.error || fallback });
    } catch {
      if (!request.signal.aborted) setProspectSearch({ country, status: "error", message: fallback });
    }
  }

  async function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;

    setError("");
    setPending(true);
    try {
      const response = await fetch("/api/market-research", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ category, countries: countries.filter(Boolean) }),
      });
      const result = await response.json() as { report?: MarketResearchReport; error?: string };
      if (!response.ok || !result.report) {
        setError(result.error || "Market research could not be completed. Try again.");
        return;
      }
      setReport(result.report);
    } catch {
      setError("Market research could not be completed. Try again.");
    } finally {
      setPending(false);
    }
  }

  if (report) {
    const { recommendation, recommendationGap, researchedAt } = report;
    const countryNames = new Map(countryOptions.map(({ code, label }) => [code, label]));
    const countryName = (code: string) => countryNames.get(code) ?? code;
    return (
      <article className="report" aria-labelledby="market-report-title">
        <button className="back-button" type="button" onClick={() => {
          prospectRequest.current?.abort();
          setProspectSearch(null);
          setReport(null);
        }}>
          <span aria-hidden="true">←</span> Edit market search
        </button>
        <header className="report-header">
          <h1 id="market-report-title" tabIndex={-1} ref={title}>{dropshippingCatalogue.categories[report.category]}</h1>
          <div className="report-meta">
            <span className="pill sample-pill">Live market research</span>
            <time dateTime={researchedAt}>{formatResearchDate(researchedAt)}</time>
          </div>
        </header>

        <section className="recommendation" aria-labelledby="market-recommendation">
          <p className="section-label">Merchant discovery priority</p>
          <h2 id="market-recommendation">
            {recommendation ? `Start with ${countryName(recommendation.code)}` : "No clear first market"}
          </h2>
          <p>{recommendation?.reason ?? recommendationGap}</p>
          {recommendation && <ReportCitations urls={recommendation.sourceUrls} />}
        </section>

        {prospectSearch && <ProspectResults result={prospectSearch} countryName={countryName(prospectSearch.country)} />}

        <div className="market-grid">
          {report.markets.map((market) => (
            <CountryFindings
              key={market.code}
              market={market}
              countryName={countryName(market.code)}
              findingProspects={prospectSearch?.country === market.code && prospectSearch.status === "loading"}
              onFindProspects={() => findProspects(market.code, report.category)}
            />
          ))}
        </div>
      </article>
    );
  }

  return (
    <div className="research market-research">
      <h1>Find a target market</h1>
      <p className="intro">Compare where to look for merchants in one catalogue category.</p>

      <form className="surface merchant-form" onSubmit={search}>
        <div className="field">
          <label htmlFor="market-category">Catalogue category</label>
          <select id="market-category" value={category} required disabled={pending} onChange={(event) => setCategory(event.target.value)}>
            <option value="">Choose a category</option>
            {Object.entries(dropshippingCatalogue.categories).map(([id, name]) => <option key={id} value={id}>{name}</option>)}
          </select>
        </div>

        <fieldset className="market-country-fields">
          <legend>Countries <span className="optional">(up to 3)</span></legend>
          <div className="market-country-options">
            {countries.map((value, index) => (
              <div className="field" key={index}>
                <label htmlFor={`market-country-${index}`}>Country {index + 1}{index > 0 && <span className="optional"> (optional)</span>}</label>
                <select
                  id={`market-country-${index}`}
                  value={value}
                  required={index === 0}
                  disabled={pending}
                  onChange={(event) => setCountries((selected) => selected.map((code, position) => position === index ? event.target.value : code))}
                >
                  <option value="">Choose a country</option>
                  {countryOptions.map(({ code, label }) => (
                    <option key={code} value={code} disabled={value !== code && countries.includes(code)}>{label}</option>
                  ))}
                </select>
              </div>
            ))}
          </div>
        </fieldset>

        <div className="report-actions">
          <button className="primary-button" type="submit" disabled={pending}>Research markets</button>
        </div>
        {pending && <p className="sample-note" role="status">Searching for country-specific evidence…</p>}
        {error && <p className="field-error" role="alert">{error}</p>}
      </form>
    </div>
  );
}
