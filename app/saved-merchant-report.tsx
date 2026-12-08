import type { ReactNode, Ref } from "react";
import CatalogueFitRow from "./catalogue-fit-row";
import { dropshippingCatalogue, matchedCategoryNames } from "./dropshipping-catalogue";
import { savedMerchantEvidence, type GeneratedReport } from "./merchant-evidence";
import ReportLayout, { QualificationGaps } from "./report-layout";
import RelevantContacts from "./relevant-contacts";

type SavedMerchantReportProps = {
  aiReport: GeneratedReport | null;
  titleRef?: Ref<HTMLHeadingElement>;
  onBack?: () => void;
  backHref?: string;
  backLabel?: string;
  contacts?: ReactNode;
  actions?: ReactNode;
  evidence?: typeof savedMerchantEvidence;
};

export default function SavedMerchantReport({
  aiReport, titleRef, onBack, backHref, backLabel, contacts, actions, evidence = savedMerchantEvidence,
}: SavedMerchantReportProps) {
  const { marketplaceEvidence, markets, merchant, qualification, savedCatalogueFit } = evidence;
  return (
    <ReportLayout
      title={merchant.name}
      subtitle={`${merchant.legalName} · France`}
      badge={aiReport ? "AI report · saved evidence" : "Sample report"}
      date={merchant.checked}
      dateLabel={aiReport ? "Evidence checked" : "Saved evidence"}
      formattedDate={merchant.checkedLabel}
      titleRef={titleRef}
      onBack={onBack}
      backHref={backHref}
      backLabel={backLabel}
      actions={actions}
      contacts={contacts === undefined ? (
        <RelevantContacts
          merchant={{
            merchantName: merchant.name,
            legalName: merchant.legalName,
            identityEvidence: { value: `${merchant.legalName} · France · SIREN ${merchant.siren}`, sourceUrls: [merchant.registry] },
            categories: savedCatalogueFit.matches.map(({ category }) => category),
          }}
          outreachFinding={savedCatalogueFit.matches[0]}
        />
      ) : contacts}
      recommendation={
        <div>
          <p className="section-label">Preliminary recommendation</p>
          <h2 id="recommendation">{aiReport?.recommendation ?? evidence.recommendation}</h2>
          <p>Saved console offers support catalogue overlap in {matchedCategoryNames(savedCatalogueFit)}.</p>
          <QualificationGaps gaps={qualification.filter(({ status }) => status === "Unknown").map(({ label }) => label)} />
          {aiReport && (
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
          )}
        </div>
      }
      leftCard={
        <>
          <section aria-labelledby="qualification">
            <h2 id="qualification">Qualification</h2>
            <dl className="data-rows">
              {qualification.map(({ label, status }) => label === dropshippingCatalogue.criterion ? (
                <CatalogueFitRow key={label} fit={savedCatalogueFit} />
              ) : (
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
        </>
      }
      rightCard={
        <>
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
        </>
      }
      sources={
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
      }
      nextAction={
        <>
          <p className="discovery-question">
            {aiReport?.discoveryQuestion ?? evidence.discoveryQuestion}
          </p>
          <p className="small-note">Use this question in a human-reviewed discovery conversation.</p>
        </>
      }
    />
  );
}
