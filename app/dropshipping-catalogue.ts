export const dropshippingCatalogue = {
  criterion: "Dropshipping catalogue fit",
  categories: {
    electronics: "Tech and consumer electronics",
    appliances: "Household appliances",
    furniture: "Furniture and décor",
    bedding: "Bedding and linens",
    cookware: "Cookware",
    toys: "Toys",
    videoGames: "Video games",
    tools: "DIY and tools",
    alcohol: "Wine and other alcoholic beverages",
    garden: "Garden and outdoor products",
  },
  examples: {
    videoGames: "consoles and gaming accessories",
    garden: "outdoor furniture, inflatable pools, and gardening tools",
  },
  conditions: ["new", "refurbished", "second-hand"],
} as const;

export type CatalogueCategory = keyof typeof dropshippingCatalogue.categories;

type CatalogueEvidence = { value: string; sourceUrls: string[] };
export type CatalogueMatch = CatalogueEvidence & { category: CatalogueCategory };
export type CatalogueFit = {
  status: "Met" | "Not met" | "Unknown";
  matches: CatalogueMatch[];
  noOverlapEvidence: CatalogueEvidence | null;
};

export function assessCatalogueFit(
  matches: CatalogueMatch[],
  noOverlapEvidence: CatalogueEvidence | null = null,
): CatalogueFit {
  const unique = [...new Map(matches.map((match) => [match.category, match])).values()];
  if (unique.length) return { status: "Met", matches: unique, noOverlapEvidence: null };

  return {
    status: noOverlapEvidence ? "Not met" : "Unknown",
    matches: [],
    noOverlapEvidence,
  };
}

export function matchedCategoryNames(fit: CatalogueFit) {
  return fit.matches.map(({ category }) => dropshippingCatalogue.categories[category]).join(", ");
}

const { criterion, categories, examples, conditions } = dropshippingCatalogue;
export const catalogueFitInstructions = [
  `Assess "${criterion}" for this fictional offer. Eligible categories are ${Object.values(categories).join("; ")}.`,
  `Video games include ${examples.videoGames}. Garden and outdoor products include ${examples.garden}.`,
  `Eligible product conditions are ${conditions.join(", ")} within those categories.`,
  "Use Met when cited merchant evidence shows meaningful overlap with at least one eligible category. Name each matched category and give a specific example. Use Not met only when a representative, cited assortment clearly has no overlap with any eligible category. Use Unknown when evidence is insufficient.",
].join("\n");
