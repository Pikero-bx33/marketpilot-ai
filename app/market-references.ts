import type { CatalogueCategory } from "./dropshipping-catalogue";
import type { TargetMarket } from "./market-research";

// Reviewed first-party pages. The sales figures still go through the same
// numeric and contextual checks as figures discovered during a search.
export function marketReferences(code: string, category: CatalogueCategory): Pick<TargetMarket, "channels" | "demandSignals"> {
  if (code !== "FR" || category !== "tools") return { channels: [], demandSignals: [] };
  const study = "https://fmbricolage.com/telechargement/les-chiffres-du-bricolage-en-2024/?tmstv=1745943226";
  return {
    demandSignals: [
      {
        measure: "spending", amount: "€1.7 billion", period: "2024", scope: "eligibleSubcategory",
        value: "Tool sales in French large DIY stores (GSB).",
        sourceUrls: [study + "#page=15"],
      },
      {
        measure: "spending", amount: "€22.1 billion", period: "2024", scope: "selectedCategory",
        value: "Total DIY sales in French large DIY stores (GSB). The tool segment is part of this total.",
        sourceUrls: ["https://fmbricolage.com/le-secteur/infos-economiques-et-financieres/les-chiffres-du-marche-2024/"],
      },
    ],
    channels: [
      {
        name: "Fnac", kind: "marketplaceListings", value: "Impact drills with partner offers.",
        sourceUrls: ["https://www.fnac.com/Perceuse-a-percussion/Perceuse-et-visseuse/nsh442712/w-4"], sellers: [],
      },
      {
        name: "Carrefour", kind: "marketplaceListings", value: "Drills, drivers and rotary hammers.",
        sourceUrls: ["https://www.carrefour.fr/r/bricolage/outillage-electrique/perceuse-visseuse-perforateur"], sellers: [],
      },
      {
        name: "Auchan", kind: "marketplaceListings", value: "Drills and drivers with partner offers.",
        sourceUrls: ["https://www.auchan.fr/jardin-auto-brico/bricolage/outillage/outillage-electroportatif/perceuse-visseuse/ca-7135409"], sellers: [],
      },
      {
        name: "Rakuten", kind: "marketplaceListings", value: "New and used drills.",
        sourceUrls: ["https://fr.shopping.rakuten.com/nav/bricolage_perceuses"], sellers: [],
      },
      {
        name: "eBay", kind: "marketplaceListings", value: "Cordless power tools.",
        sourceUrls: ["https://www.ebay.fr/b/Autres-outils-electriques-sans-fil-pour-le-bricolage/632/bn_99077452"], sellers: [],
      },
      {
        name: "Cdiscount", kind: "retail", value: "Cordless drill sold directly by Cdiscount.",
        sourceUrls: ["https://www.cdiscount.com/bricolage/outillage/perceuse-visseuse-a-percussion-black-decker-bl/f-166010101-aaalz83679.html"], sellers: [],
      },
      {
        name: "ManoMano", kind: "marketplaceListings", value: "Drills and accessories.",
        sourceUrls: ["https://www.manomano.fr/perceuse-1146"], sellers: [],
      },
      {
        name: "Castorama", kind: "retail", value: "Drill drivers.",
        sourceUrls: ["https://www.castorama.fr/perceuse-visseuse/cat_id_0003518.cat"], sellers: [],
      },
      {
        name: "Leroy Merlin", kind: "namedSellerOffers", value: "Corded drills with named third-party sellers.",
        sourceUrls: ["https://www.leroymerlin.fr/produits/outillage/outillage-electroportatif/perceuse/perceuse-filaire/"],
        sellers: ["Mister PRO", "Distriartisan", "Cotebrico"].map(value => ({
          value, attribution: "Vendu par " + value,
          sourceUrls: ["https://www.leroymerlin.fr/produits/outillage/outillage-electroportatif/perceuse/perceuse-filaire/"],
        })),
      },
    ],
  };
}
