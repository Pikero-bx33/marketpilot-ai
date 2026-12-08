import { z } from "zod";
import { citedText } from "./live-report";
import { marketCategory, marketCountry } from "./market-research";

export const prospectInput = z.object({
  category: marketCategory,
  country: marketCountry,
});

export const prospectResearchSchema = z.object({
  merchants: z.array(z.object({
    name: z.string(),
    merchantType: z.enum(["specialistShop", "thirdPartySeller", "marketplaceOperator", "other"]),
    profileUrl: z.string(),
    profileTitle: z.string(),
    profileKind: z.enum(["storefront", "sellerProfile", "productPage", "other"]),
    sellerEvidence: z.object({ sellerName: z.string(), excerpt: z.string(), sourceUrls: z.array(z.string()) }),
    categoryEvidence: citedText,
    marketEvidence: citedText,
  })),
});

export type ProspectCandidate = z.infer<typeof prospectResearchSchema>["merchants"][number];

export type Prospect = {
  name: string;
  profileUrl: string;
  reason: string;
  sourceUrls: string[];
};
