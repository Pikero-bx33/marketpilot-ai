import Link from "next/link";
import { useEffect, useRef } from "react";
import type { Prospect, ProspectReport } from "../prospects";
import { ReportCitations } from "../report-layout";
import { marketSearchParam } from "./market-search-session";

export type ProspectSearch =
  | { country: string; status: "loading" }
  | { country: string; status: "error"; message: string }
  | { country: string; status: "complete"; prospects: Prospect[] } & Partial<ProspectReport>;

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
      {result.status === "loading" && <p className="small-note" role="status">Checking seller profiles and ratings on priority marketplaces…</p>}
      {result.status === "error" && <p className="field-error" role="alert">{result.message}</p>}
      {result.status === "complete" && <>
        {result.spendingLimitReached && <p className="field-error" role="alert">
          MarketPilot reached its AI spending limit. The seller search is incomplete. Previously checked sellers show the date of their last review.
        </p>}
        {result.platforms && <p className="small-note">Top 5 per marketplace among sellers found, ranked by seller rating, then review count. Sellers with review counts only appear after rated sellers.</p>}
        {(result.platforms ?? [""]).filter(platform => !platform || result.prospects.some(p => p.platform === platform)).map(platform => (
          <section key={platform} className={platform ? "card-divider" : undefined}>
          {platform && <h3>{platform}</h3>}
          <ul className="prospect-list">
            {result.prospects.filter(p => !platform || p.platform === platform).map(({ name, profileUrl, reason, sourceUrls, rating, scale, reviews, reviewedAt }) => (
              <li key={profileUrl}>
                <div>
                  <h3>{name}</h3>
                  {platform && <p className="market-period">
                    {rating !== undefined && <>Seller rating {rating}/{scale} </>}
                    {reviews !== undefined && <>· {reviews.toLocaleString("en-GB")} seller reviews </>}
                    {reviewedAt && <>· Checked {reviewedAt}</>}
                  </p>}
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
          </section>
        ))}
        {!result.prospects.length && <p className="small-note" role="status">No merchants had enough cited evidence for this country and category.</p>}
        {result.platforms && <p className="small-note">Priority marketplaces without a verified seller score or review count: {result.platforms.filter(p => !result.incomplete?.includes(p) && !result.prospects.some(s => s.platform === p)).join(", ") || "None"}</p>}
        {!!result.incomplete?.length && <p className="small-note">Search incomplete: {result.incomplete.join(", ")}</p>}
      </>}
    </section>
  );
}
