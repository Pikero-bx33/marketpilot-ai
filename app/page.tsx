import MerchantResearch from "./merchant-research";

export default function Home() {
  return (
    <>
      <header className="app-header">
        <div className="shell brand">
          <span className="brand-mark" aria-hidden="true">↗</span>
          MarketPilot AI
        </div>
      </header>
      <main className="shell workspace">
        <MerchantResearch />
      </main>
    </>
  );
}
