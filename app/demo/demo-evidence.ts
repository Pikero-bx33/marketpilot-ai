import type { RelevantContact } from "../contact-research";
import type { TargetMarket } from "../market-research";
import { marketplaceEvidence, merchant, pixmaniaFrance } from "../merchant-evidence";
import type { Prospect } from "../prospects";

const consoleOffer = marketplaceEvidence[0].sources[0].url;

export const demoMarket: TargetMarket = {
  code: "FR",
  searched: true,
  purchaseEvidence: false,
  demandSignals: [],
  barriers: [],
  channels: [{
    name: "Cdiscount",
    kind: "namedSellerOffers",
    value: marketplaceEvidence[0].finding,
    sourceUrls: [consoleOffer],
    sellers: [{ value: merchant.name, attribution: "Seller named on the saved offer.", sourceUrls: [consoleOffer] }],
  }],
};

export const demoProspect: Prospect = {
  name: merchant.name,
  profileUrl: pixmaniaFrance,
  reason: "Saved French storefront and console offers show activity in the Video games category.",
  sourceUrls: [pixmaniaFrance, consoleOffer],
};

export const demoContact: RelevantContact = {
  name: "Camille Demo",
  role: "Category coordinator",
  employer: merchant.legalName,
  label: "Possible gateway",
  relevance: "An example of a contact who could point you to the right team.",
  sourceUrls: [],
  email: null,
  phone: null,
};
