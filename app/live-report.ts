import { z } from "zod";
import { dropshippingCatalogue, type CatalogueCategory, type CatalogueFit } from "./dropshipping-catalogue";

export const merchantResearchInput = z.object({
  name: z.string().trim().min(1).max(160),
  url: z.string().trim().max(2048).pipe(
    z.union([z.literal(""), z.url({ protocol: /^https?$/ })]),
  ).optional(),
});

export const citedText = z.object({
  value: z.string(),
  sourceUrls: z.array(z.string()),
});

const qualificationFinding = citedText.extend({
  status: z.enum(["Met", "Not met", "Evidenced"]),
});

const catalogueAssessment = z.object({
  matches: z.array(citedText.extend({
    category: z.enum(Object.keys(dropshippingCatalogue.categories) as CatalogueCategory[]),
  })),
  noOverlapEvidence: citedText.nullable(),
});

export const merchantKey = (name: string) => name.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();

export const liveReportSchema = z.object({
  match: z.enum(["Matched", "Ambiguous", "Unverified"]),
  matchEvidence: citedText.nullable(),
  identity: z.object({
    legalName: citedText.nullable(),
    country: citedText.nullable(),
    registrationNumber: citedText.nullable(),
    founded: citedText.nullable(),
  }),
  qualification: z.object({
    onlineSelling: qualificationFinding.nullable(),
    catalogueFit: catalogueAssessment,
    sellingDuration: qualificationFinding.nullable(),
    turnover: qualificationFinding.nullable(),
    transactions: qualificationFinding.nullable(),
    integrationCapacity: qualificationFinding.nullable(),
    supplierInterest: qualificationFinding.nullable(),
  }),
  markets: z.array(citedText),
  findings: z.array(citedText.extend({
    countryCode: z.string(),
    seller: z.string(),
    kind: z.enum(["Seller profile", "Brand store"]),
  })),
  news: z.array(citedText.extend({ date: z.string() })),
  groupTurnover: citedText.nullable(),
  history: citedText.extend({ date: z.string() }).nullable(),
});

export type CitedText = z.infer<typeof citedText>;
type ResearchedReport = z.infer<typeof liveReportSchema>;
export type LiveReport = Omit<ResearchedReport, "qualification" | "history" | "findings"> & {
  spendingLimitReached?: boolean;
  findings: CitedText[];
  merchantName: string;
  researchedAt: string;
  qualification: Omit<ResearchedReport["qualification"], "catalogueFit"> & { catalogueFit: CatalogueFit };
};
