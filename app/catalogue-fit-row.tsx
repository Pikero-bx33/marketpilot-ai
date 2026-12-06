import { dropshippingCatalogue, type CatalogueFit } from "./dropshipping-catalogue";
import { ReportCitations } from "./report-layout";

export default function CatalogueFitRow({ fit }: { fit: CatalogueFit }) {
  return (
    <div className="live-data-row">
      <dt>{dropshippingCatalogue.criterion}</dt>
      <dd>
        <span className={fit.status === "Met" ? "pill met-pill" : "pill unknown-pill"}>{fit.status}</span>
        {fit.matches.length > 0 && (
          <ul className="catalogue-matches">
            {fit.matches.map(({ category, value, sourceUrls }) => (
              <li key={category}>
                <strong>{dropshippingCatalogue.categories[category]}</strong>
                <p>{value}</p>
                <ReportCitations urls={sourceUrls} />
              </li>
            ))}
          </ul>
        )}
        {fit.noOverlapEvidence && (
          <>
            <p>{fit.noOverlapEvidence.value}</p>
            <ReportCitations urls={fit.noOverlapEvidence.sourceUrls} />
          </>
        )}
        {fit.status === "Unknown" && <p>The evidence is insufficient to assess the assortment.</p>}
      </dd>
    </div>
  );
}
