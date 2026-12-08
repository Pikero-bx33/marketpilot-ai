import { merchantResearchInput } from "./live-report";
import MerchantResearch from "./merchant-research";
import { requireSession } from "./session";
import { marketSearchId, marketSearchParam } from "./target-markets/market-search-session";
import { sourceKey } from "./web-research";

export default async function Home({ searchParams }: PageProps<"/">) {
  await requireSession();
  const { merchant: name, url, [marketSearchParam]: search } = await searchParams;
  const input = merchantResearchInput.safeParse({ name, url });
  if (!input.success || (input.data.url && !sourceKey(input.data.url))) return <MerchantResearch />;

  const searchId = marketSearchId(search);
  return (
    <MerchantResearch
      key={JSON.stringify([input.data, searchId])}
      initialName={input.data.name}
      initialUrl={input.data.url}
      marketReturnHref={searchId ? `/target-markets?${marketSearchParam}=${searchId}` : undefined}
    />
  );
}
