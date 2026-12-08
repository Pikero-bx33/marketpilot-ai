import { Suspense } from "react";
import { marketCountries } from "../market-countries";
import { requireSession } from "../session";
import TargetMarketResearch from "./target-market-research";

export default async function TargetMarketsPage() {
  await requireSession();
  return (
    <Suspense fallback={<p role="status">Loading market search…</p>}>
      <TargetMarketResearch countryOptions={marketCountries} />
    </Suspense>
  );
}
