import { marketCountries } from "../market-countries";
import TargetMarketResearch from "./target-market-research";

export default function TargetMarketsPage() {
  return <TargetMarketResearch countryOptions={marketCountries} />;
}
