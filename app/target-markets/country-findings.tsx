import { channelLabels, demandMeasureLabels, merchantEntryPoint } from "../market-evidence";
import type { TargetMarket } from "../market-research";
import { ReportCitations } from "../report-layout";

export default function CountryFindings({ market, countryName, findingProspects = false, onFindProspects }: {
  market: TargetMarket;
  countryName: string;
  findingProspects?: boolean;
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
        {!purchaseEvidence && <p className="small-note">{market.searched
          ? "No recent sales figure passed the checks for this category and country."
          : "Research did not complete."}</p>}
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
        {!!market.demandSources?.length && <details>
          <summary>Demand research sources ({market.demandSources.length})</summary>
          <ReportCitations urls={market.demandSources} />
        </details>}
        {!!market.rejectedDemand?.length && <details>
          <summary>Figures excluded from demand ({market.rejectedDemand.length})</summary>
          <ul className="market-findings">
            {market.rejectedDemand.map(({ value, sourceUrls }, index) => (
              <li key={index}><p>{value}</p><ReportCitations urls={sourceUrls} /></li>
            ))}
          </ul>
        </details>}
      </section>

      <section className="card-divider" aria-labelledby={`channels-${code}`}>
        <h3 id={`channels-${code}`}>Sales channels</h3>
        <p className="small-note">General and specialist platforms with cited category pages or offers. Coverage depends on available sources.</p>
        {market.channelSearchIncomplete && <p className="small-note">The marketplace search was incomplete.</p>}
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
