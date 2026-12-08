import Link from "next/link";
import { useEffect, useRef } from "react";
import type { Prospect } from "../prospects";
import { ReportCitations } from "../report-layout";
import { marketSearchParam } from "./market-search-session";

export type ProspectSearch =
  | { country: string; status: "loading" }
  | { country: string; status: "error"; message: string }
  | { country: string; status: "complete"; prospects: Prospect[] };

export default function ProspectResults({ result, countryName, searchId, onResearchMerchant }: {
  result: ProspectSearch;
  countryName: string;
  searchId?: string | null;
  onResearchMerchant?: () => void;
}) {
  const title = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    title.current?.focus();
  }, [result.country]);

  return (
    <section className="surface report-card prospect-results" aria-labelledby="prospect-title">
      <h2 id="prospect-title" ref={title} tabIndex={-1}>Prospects in {countryName}</h2>
      {result.status === "loading" && <p className="small-note" role="status">Looking for merchants with cited offers…</p>}
      {result.status === "error" && <p className="field-error" role="alert">{result.message}</p>}
      {result.status === "complete" && (
        result.prospects.length > 0 ? (
          <ul className="prospect-list">
            {result.prospects.map(({ name, profileUrl, reason, sourceUrls }) => (
              <li key={profileUrl}>
                <div>
                  <h3>{name}</h3>
                  <a className="prospect-store" href={profileUrl} target="_blank" rel="noreferrer">
                    Store or seller profile <span aria-hidden="true">↗</span>
                  </a>
                  <p>{reason}</p>
                  <ReportCitations urls={sourceUrls} />
                </div>
                {onResearchMerchant ? (
                  <button type="button" className="secondary-button" onClick={onResearchMerchant}>Research merchant</button>
                ) : (
                  <Link
                    className="secondary-button"
                    href={{ pathname: "/", query: { merchant: name, url: profileUrl, ...(searchId && { [marketSearchParam]: searchId }) } }}
                    prefetch={false}
                  >
                    Research merchant
                  </Link>
                )}
              </li>
            ))}
          </ul>
        ) : <p className="small-note" role="status">No merchants had enough cited evidence for this country and category.</p>
      )}
    </section>
  );
}
