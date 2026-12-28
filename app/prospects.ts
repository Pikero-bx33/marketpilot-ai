import { z } from "zod";
import { marketCategory, marketCountry } from "./market-research";

export const prospectInput = z.object({
  category: marketCategory,
  country: marketCountry,
});

export const prospectResearchSchema = z.object({
  merchants: z.array(z.object({
    name: z.string(),
    profileUrl: z.string(),
    profileTitle: z.string(),
    offerUrl: z.string(),
    offer: z.string(),
    sellerLabel: z.string(),
    countryEvidence: z.string(),
    rating: z.number().nullable(),
    scale: z.enum(["5", "10", "100"]).nullable(),
    reviews: z.number().int().nullable(),
    feedbackExcerpt: z.string(),
  })),
});

export type ProspectCandidate = z.infer<typeof prospectResearchSchema>["merchants"][number];

export type Prospect = {
  name: string;
  profileUrl: string;
  reason: string;
  sourceUrls: string[];
  platform?: string;
  rating?: number;
  scale?: number;
  reviews?: number;
  reviewedAt?: string;
};

export type ProspectReport = {
  spendingLimitReached?: boolean;
  prospects: Prospect[];
  platforms: string[];
  incomplete: string[];
};
