import type { TargetMarket } from "./market-research";

export const demandMeasureLabels = {
  spending: "Sales value",
  unitsSold: "Units sold",
  reportedPurchases: "Reported purchases",
  searchInterest: "Search interest",
  purchaseIntent: "Purchase intent",
};

export const channelLabels = {
  sellerDirectory: "Seller directory",
  namedSellerOffers: "Offers with named sellers",
  marketplaceListings: "Marketplace seller activity",
  retail: "Retail channel",
};

export function isPurchaseEvidence({ measure }: TargetMarket["demandSignals"][number]) {
  return measure === "spending" || measure === "unitsSold" || measure === "reportedPurchases";
}

export function merchantEntryPoint(channels: TargetMarket["channels"]) {
  const directory = channels.find(({ kind, sellers }) => kind === "sellerDirectory" && sellers.length >= 2);
  return directory ?? channels.find(({ kind, sellers }) => kind === "namedSellerOffers" && sellers.length >= 1);
}
