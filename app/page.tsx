import { merchantResearchInput } from "./live-report";
import MerchantResearch from "./merchant-research";
import { sourceKey } from "./web-research";

export default async function Home({ searchParams }: PageProps<"/">) {
  const { merchant: name, url } = await searchParams;
  const input = merchantResearchInput.safeParse({ name, url });
  if (!input.success || (input.data.url && !sourceKey(input.data.url))) return <MerchantResearch />;

  return (
    <MerchantResearch
      key={JSON.stringify(input.data)}
      initialName={input.data.name}
      initialUrl={input.data.url}
    />
  );
}
