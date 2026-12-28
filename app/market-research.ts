import { z } from "zod";
import { dropshippingCatalogue, type CatalogueCategory } from "./dropshipping-catalogue";
import { citedText, type CitedText } from "./live-report";
import { marketCountryNames } from "./market-countries";

export const marketCategory = z.enum(Object.keys(dropshippingCatalogue.categories) as CatalogueCategory[]);
export const marketCountry = z.string().refine((code) => marketCountryNames.has(code));

export const marketSearchInput = z.object({
  category: marketCategory,
  countries: z.array(marketCountry).min(1).max(3)
    .refine((codes) => new Set(codes).size === codes.length),
});

const demandSignal = citedText.extend({
  measure: z.enum(["spending", "unitsSold", "reportedPurchases", "searchInterest", "purchaseIntent"]),
  amount: z.string(),
  period: z.string(),
  scope: z.enum(["selectedCategory", "eligibleSubcategory", "broaderCategory"]),
});

const channel = citedText.extend({
  name: z.string(),
  kind: z.enum(["sellerDirectory", "namedSellerOffers", "marketplaceListings", "retail"]),
  sellers: z.array(citedText.extend({ attribution: z.string() })),
});

export const marketResearchSchema = z.object({
  demandSignals: z.array(demandSignal),
  channels: z.array(channel),
  barriers: z.array(citedText),
});

type Market = z.infer<typeof marketResearchSchema>;

export type TargetMarket = Market & {
  demandSources?: string[];
  rejectedDemand?: CitedText[];
  channelSearchIncomplete?: boolean;
  code: string;
  searched: boolean;
  purchaseEvidence: boolean;
};

export type MarketRecommendation = {
  code: string;
  reason: string;
  sourceUrls: string[];
};

export type MarketResearchReport = {
  spendingLimitReached?: boolean;
  category: CatalogueCategory;
  researchedAt: string;
  markets: TargetMarket[];
  recommendation: MarketRecommendation | null;
  recommendationGap: string | null;
};
