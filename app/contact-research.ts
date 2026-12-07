import { z } from "zod";
import { dropshippingCatalogue, type CatalogueCategory } from "./dropshipping-catalogue";
import { citedText } from "./live-report";

export const contactResearchInput = z.object({
  merchantName: z.string().trim().min(1).max(160),
  legalName: z.string().trim().min(1).max(500).nullable(),
  identityEvidence: z.object({
    value: z.string().trim().min(1).max(1500),
    sourceUrls: z.array(z.url({ protocol: /^https?$/ }).max(2048)).min(1).max(10),
  }),
  categories: z.array(z.enum(Object.keys(dropshippingCatalogue.categories) as CatalogueCategory[])).max(10),
});

const publishedContact = citedText.extend({ excerpt: z.string() });

export const contactSearchOutput = z.object({
  people: z.array(z.object({
    name: z.string(),
    role: z.string(),
    employer: z.string(),
    relationship: z.enum(["Decision remit", "Direct gateway", "Related gateway"]),
    relevance: z.string(),
    employment: citedText.extend({ kind: z.enum(["Employer", "Independent"]) }),
    email: publishedContact.nullable(),
    phone: publishedContact.nullable(),
  })).max(6),
});

export const contactVerificationOutput = z.object({
  people: z.array(z.object({
    name: z.string(),
    employer: z.string(),
    role: z.string(),
    status: z.enum(["Current", "Former", "Wrong employer", "Unverified"]),
    employment: z.object({ excerpt: z.string(), sourceUrls: z.array(z.string()) }).nullable(),
    email: publishedContact.nullable(),
    phone: publishedContact.nullable(),
  })).max(6),
});

export type ContactResearchInput = z.infer<typeof contactResearchInput>;

export type RelevantContact = {
  name: string;
  role: string;
  employer: string;
  label: "Potential decision-maker" | "Possible gateway";
  relevance: string;
  sourceUrls: string[];
  email: z.infer<typeof citedText> | null;
  phone: z.infer<typeof citedText> | null;
};

export type ContactResearchResult = {
  contacts: RelevantContact[];
  suggestedRole: string | null;
};
