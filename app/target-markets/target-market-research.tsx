"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { dropshippingCatalogue } from "../dropshipping-catalogue";
import type { MarketCountryOption } from "../market-countries";
import type { MarketResearchReport } from "../market-research";
import type { ProspectReport } from "../prospects";
import { formatResearchDate, ReportCitations } from "../report-layout";
import { marketSearchId, marketSearchParam, parseMarketSearch, readMarketSearch, saveMarketSearch, type MarketSearchSnapshot } from "./market-search-session";
import CountryFindings from "./country-findings";
import ProspectResults, { type ProspectSearch } from "./prospect-results";

// Published snapshots are immutable. Navigation changes the key used to read them.
const subscribeToSearch = () => () => {};
const serverSearch = () => null;

export default function TargetMarketResearch({ countryOptions }: { countryOptions: MarketCountryOption[] }) {
  const searchId = marketSearchId(useSearchParams().get(marketSearchParam));
  const serialized = useSyncExternalStore(subscribeToSearch, () => readMarketSearch(searchId), serverSearch);
  const initialSnapshot = parseMarketSearch(serialized, countryOptions);
  return (
    <MarketSearch
      key={initialSnapshot ? searchId : "new-search"}
      countryOptions={countryOptions}
      initialSnapshot={initialSnapshot}
      initialSearchId={searchId}
    />
  );
}

function MarketSearch({ countryOptions, initialSnapshot, initialSearchId }: {
  countryOptions: MarketCountryOption[];
  initialSnapshot: MarketSearchSnapshot | null;
  initialSearchId: string | null;
}) {
  const [category, setCategory] = useState<string>(initialSnapshot?.category ?? "");
  const [countries, setCountries] = useState(initialSnapshot?.countries ?? ["", "", ""]);
  const [snapshot, setSnapshot] = useState(initialSnapshot);
  const [searchId, setSearchId] = useState(initialSearchId);
  const [editing, setEditing] = useState(!initialSnapshot);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [prospectSearch, setProspectSearch] = useState<ProspectSearch | null>(initialSnapshot?.shortlist ?? null);
  const title = useRef<HTMLHeadingElement>(null);
  const marketRequest = useRef<AbortController | null>(null);
  const prospectRequest = useRef<AbortController | null>(null);

  useEffect(() => {
    if (!editing && snapshot && !prospectSearch) title.current?.focus();
  }, [editing, snapshot, prospectSearch]);

  useEffect(() => () => {
    marketRequest.current?.abort();
    prospectRequest.current?.abort();
  }, []);

  function showSnapshot(next: MarketSearchSnapshot) {
    setSnapshot(next);
    setSearchId(saveMarketSearch(next));
  }

  async function findProspects(country: string, current: MarketSearchSnapshot) {
    prospectRequest.current?.abort();
    const request = new AbortController();
    prospectRequest.current = request;
    setProspectSearch({ country, status: "loading" });

    const fallback = "Prospect research could not be completed. Try again.";
    try {
      const response = await fetch("/api/prospects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ country, category: current.report.category }),
        signal: request.signal,
      });
      const result = await response.json() as Partial<ProspectReport> & { error?: string };
      if (request.signal.aborted) return;
      if (response.ok && result.prospects) {
        const shortlist = { country, status: "complete", prospects: result.prospects,
          platforms: result.platforms, incomplete: result.incomplete, spendingLimitReached: result.spendingLimitReached } as const;
        setProspectSearch(shortlist);
        showSnapshot({ ...current, shortlist });
      } else {
        setProspectSearch({ country, status: "error", message: result.error || fallback });
      }
    } catch {
      if (!request.signal.aborted) setProspectSearch({ country, status: "error", message: fallback });
    }
  }

  async function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;

    marketRequest.current?.abort();
    const request = new AbortController();
    marketRequest.current = request;
    setError("");
    setPending(true);
    const countryCodes = countries.filter(Boolean);
    try {
      const response = await fetch("/api/market-research", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ category, countries: countryCodes }),
        signal: request.signal,
      });
      const result = await response.json() as { report?: MarketResearchReport; error?: string };
      if (request.signal.aborted) return;
      if (!response.ok || !result.report || result.report.category !== category ||
        result.report.markets.map(({ code }) => code).join() !== countryCodes.join()) {
        setError(result.error || "Market research could not be completed. Try again.");
        return;
      }
      setProspectSearch(null);
      setEditing(false);
      showSnapshot({ category: result.report.category, countries, report: result.report, shortlist: null });
    } catch {
      if (!request.signal.aborted) setError("Market research could not be completed. Try again.");
    } finally {
      if (!request.signal.aborted) setPending(false);
    }
  }

  if (snapshot && !editing) {
    const { report } = snapshot;
    const { recommendation, recommendationGap, researchedAt } = report;
    const countryNames = new Map(countryOptions.map(({ code, label }) => [code, label]));
    const countryName = (code: string) => countryNames.get(code) ?? code;
    return (
      <article className="report" aria-labelledby="market-report-title">
        <button className="back-button" type="button" onClick={() => {
          prospectRequest.current?.abort();
          setProspectSearch(snapshot.shortlist);
          setEditing(true);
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

        {report.spendingLimitReached && <p className="field-error" role="alert">
          MarketPilot reached its AI spending limit. This report is incomplete and may include previously checked sources.
        </p>}
        <section className="recommendation" aria-labelledby="market-recommendation">
          <p className="section-label">Merchant discovery priority</p>
          <h2 id="market-recommendation">
            {recommendation ? `Start with ${countryName(recommendation.code)}` :
              report.markets.length === 1 && report.markets[0].searched
                ? `No verified sellers found in ${countryName(report.markets[0].code)}`
                : "No clear first market"}
          </h2>
          <p>{recommendation?.reason ?? recommendationGap}</p>
          {recommendation && <ReportCitations urls={recommendation.sourceUrls} />}
        </section>

        {prospectSearch && <ProspectResults result={prospectSearch} countryName={countryName(prospectSearch.country)} searchId={searchId} />}

        <div className="market-grid">
          {report.markets.map((market) => (
            <CountryFindings
              key={market.code}
              market={market}
              countryName={countryName(market.code)}
              findingProspects={prospectSearch?.country === market.code && prospectSearch.status === "loading"}
              onFindProspects={() => findProspects(market.code, snapshot)}
            />
          ))}
        </div>
      </article>
    );
  }

  const criteriaChanged = snapshot && (snapshot.category !== category ||
    snapshot.countries.filter(Boolean).join() !== countries.filter(Boolean).join());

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

        <fieldset className="market-country-fields" aria-label="Countries">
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
          {snapshot && !criteriaChanged && <button className="secondary-button" type="button" disabled={pending} onClick={() => setEditing(false)}>View existing results</button>}
        </div>
        {pending && <p className="sample-note" role="status">Searching for country-specific evidence…</p>}
        {!pending && criteriaChanged && <p className="sample-note" role="status">Criteria changed. Run a new search to update the comparison and shortlist.</p>}
        {!snapshot && initialSearchId && <p className="sample-note">These results are unavailable in this tab. Run a new search to continue.</p>}
        {error && <p className="field-error" role="alert">{error}</p>}
      </form>
    </div>
  );
}
