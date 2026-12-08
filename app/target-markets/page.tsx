import { Suspense } from "react";
import { marketCountries } from "../market-countries";
import TargetMarketResearch from "./target-market-research";

export default function TargetMarketsPage() {
  return (
    <Suspense fallback={<p role="status">Loading market search…</p>}>
      <TargetMarketResearch countryOptions={marketCountries} />
    </Suspense>
  );
}
