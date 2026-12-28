import type { ReactNode, Ref } from "react";
import CatalogueFitRow from "./catalogue-fit-row";
import { dropshippingCatalogue, matchedCategoryNames } from "./dropshipping-catalogue";
import type { CitedText, LiveReport } from "./live-report";
import ReportLayout, { formatResearchDate, QualificationGaps, ReportCitations } from "./report-layout";
import RelevantContacts from "./relevant-contacts";

const liveIdentityLabels = {
  legalName: "Legal entity",
  country: "Country of registration",
  registrationNumber: "Company registration number",
  founded: "Founded",
};

const liveQualificationLabels = {
  onlineSelling: "Online selling",
  catalogueFit: dropshippingCatalogue.criterion,
  sellingDuration: "Online selling for at least 2 years",
  turnover: "Legal entity turnover",
  transactions: "Country-level transaction history",
  integrationCapacity: "Integration capacity",
  supplierInterest: "Willingness to test a supplier",
};

function Findings({ entries }: { entries: CitedText[] }) {
  if (!entries.length) return <p className="small-note">Unknown</p>;

  return (
    <ul className="source-list live-findings">
      {entries.map(({ value, sourceUrls }, index) => (
        <li key={index}>
          <p>{value}</p>
          <ReportCitations urls={sourceUrls} />
        </li>
      ))}
    </ul>
  );
}

type LiveMerchantReportProps = {
  report: LiveReport;
  titleRef?: Ref<HTMLHeadingElement>;
  onBack?: () => void;
  backHref?: string;
  actions?: ReactNode;
};

export default function LiveMerchantReport({ report, titleRef, onBack, backHref, actions }: LiveMerchantReportProps) {
  const { identity, qualification, match, matchEvidence } = report;
  const { catalogueFit } = qualification;
  const matched = match === "Matched";
  const worthDiscovery = qualification.onlineSelling?.status === "Met" && catalogueFit.status === "Met";
  const recommendation = catalogueFit.status === "Not met"
    ? "Low fit for the current offer"
    : worthDiscovery ? "Worth a discovery conversation" : "Gather more evidence first";
  const rationale = {
    Met: `The cited assortment overlaps in ${matchedCategoryNames(catalogueFit)}.`,
    "Not met": "The cited assortment falls outside the eligible dropshipping categories.",
    Unknown: "The evidence is insufficient to assess the merchant’s assortment against the dropshipping catalogue.",
  }[catalogueFit.status];
  const labels = { ...liveQualificationLabels, turnover: identity.country?.value.toLowerCase() === "france"
    ? "French entity turnover" : liveQualificationLabels.turnover };
  const gaps = Object.entries(labels).filter(([field]) =>
    field !== "catalogueFit" && !qualification[field as keyof typeof qualification],
  ).map(([, label]) => label);
  const nextAction = catalogueFit.status === "Not met"
    ? "Revisit if the merchant expands into an eligible category."
    : worthDiscovery
      ? "Would the merchant consider testing a small range in one of the matched categories?"
      : "Verify the open qualification questions before proposing a supplier test.";

  return (
    <ReportLayout
      title={report.merchantName}
      badge="Live research"
      date={report.researchedAt}
      dateLabel="Researched"
      formattedDate={formatResearchDate(report.researchedAt)}
      titleRef={titleRef}
      onBack={onBack}
      backHref={backHref}
      actions={actions}
      contacts={matched && matchEvidence && (
        <RelevantContacts
          merchant={{
            merchantName: report.merchantName,
            legalName: identity.legalName?.value ?? null,
            identityEvidence: matchEvidence,
            categories: catalogueFit.matches.map(({ category }) => category),
          }}
          outreachFinding={catalogueFit.matches[0]}
        />
      )}
      notice={
        <section className="surface match-notice" aria-labelledby="merchant-match">
          {report.spendingLimitReached && <p className="field-error" role="alert">
            MarketPilot reached its AI spending limit. The search for recent news and past online sales is incomplete.
          </p>}
          <h2 id="merchant-match">
            {matched ? "Merchant match" : match === "Ambiguous" ? "Merchant match is ambiguous" : "Merchant match is unverified"}
          </h2>
          <p>{matchEvidence?.value ?? "The search did not establish which merchant matches the supplied details."}</p>
          {matchEvidence && <ReportCitations urls={matchEvidence.sourceUrls} />}
        </section>
      }
      recommendation={
        <>
          <p className="section-label">Preliminary recommendation</p>
          <h2 id="recommendation">{matched ? recommendation : "Recommendation deferred"}</h2>
          <p>{matched ? rationale : "Confirm the merchant’s identity before making a sales recommendation."}</p>
          {matched && <QualificationGaps gaps={gaps} />}
        </>
      }
      leftCard={
        <>
          <section aria-labelledby="qualification">
            <h2 id="qualification">Qualification</h2>
            <dl className="data-rows">
              {Object.entries(labels).map(([field, label]) => {
                if (field === "catalogueFit") return <CatalogueFitRow key={field} fit={catalogueFit} />;
                const finding = qualification[field as keyof Omit<typeof qualification, "catalogueFit">];
                return (
                  <div className="live-data-row" key={field}>
                    <dt>{label}</dt>
                    <dd>
                      <span className={finding?.status === "Met" ? "pill met-pill" : "pill unknown-pill"}>{finding?.status ?? "Unknown"}</span>
                      {finding && (
                        <>
                          <p>{finding.value}</p>
                          <ReportCitations urls={finding.sourceUrls} />
                        </>
                      )}
                    </dd>
                  </div>
                );
              })}
              {report.groupTurnover && <div className="live-data-row">
                <dt>Group turnover</dt>
                <dd><p>{report.groupTurnover.value}</p><ReportCitations urls={report.groupTurnover.sourceUrls} /></dd>
              </div>}
            </dl>
          </section>

          <section className="card-divider" aria-labelledby="company-identity">
            <h2 id="company-identity">Company identity</h2>
            <dl className="data-rows">
              {Object.entries(liveIdentityLabels).map(([field, label]) => {
                const finding = identity[field as keyof typeof identity];
                return (
                  <div className="live-data-row" key={field}>
                    <dt>{label}</dt>
                    <dd>
                      <p>{finding?.value ?? "Unknown"}</p>
                      {finding && <ReportCitations urls={finding.sourceUrls} />}
                    </dd>
                  </div>
                );
              })}
            </dl>
          </section>
        </>
      }
      rightCard={
        <>
          <section aria-labelledby="marketplace-evidence">
            <h2 id="marketplace-evidence">Marketplace evidence</h2>
            {report.findings.length ? <Findings entries={report.findings} /> :
              <p className="small-note">No verified French or EU storefront found.</p>}
          </section>

          <section className="card-divider" aria-labelledby="markets">
            <h2 id="markets">Markets with evidence</h2>
            <Findings entries={report.markets} />
          </section>
          <section className="card-divider" aria-labelledby="recent-news">
            <h2 id="recent-news">Recent news</h2>
            <Findings entries={report.news} />
          </section>
        </>
      }
      nextAction={
        <>
          <p className="discovery-question">{matched ? nextAction : "Confirm the official store or seller profile and run the research again."}</p>
          {matched && <p className="small-note">Review the findings before any outreach.</p>}
        </>
      }
    />
  );
}
