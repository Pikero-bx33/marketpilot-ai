import { frenchMarketplaceGuide } from "./french-marketplaces";
import { europeanMarketplaceGuide, priorityChannels } from "./european-marketplaces";
import type { CatalogueCategory } from "./dropshipping-catalogue";

const sectors: Record<CatalogueCategory, RegExp> = {
  electronics: /High-tech|reconditionné/,
  appliances: /High-tech|Maison/,
  furniture: /Maison/,
  bedding: /Maison/,
  cookware: /Maison/,
  toys: /Jouets|Culture/,
  videoGames: /Culture|High-tech|reconditionné/,
  tools: /Bricolage/,
  alcohol: /Alimentation/,
  garden: /Bricolage|Sport/,
};

export function prospectPlatforms(category: CatalogueCategory, country: string) {
  const relevant = sectors[category];
  const local = priorityChannels[country as keyof typeof priorityChannels];
  if (!local) return [];
  const domains = new Set<string>();
  if (country === "FR") {
    for (const group of frenchMarketplaceGuide) {
      if (group.category === "Généralistes" || relevant.test(group.category)) {
        group.priority.forEach(domain => domains.add(domain));
      }
    }
  }
  for (const group of europeanMarketplaceGuide) {
    if (!group.category.includes("généralistes") && !relevant.test(group.category)) continue;
    for (const [domain] of group.channels) {
      if (local.some(site => site.split(".")[0] === domain.split(".")[0])) {
        domains.add(local.find(site => site.split(".")[0] === domain.split(".")[0])!);
      }
    }
  }
  // The regional directory supplies example domains. Search the local version
  // and require local offers before accepting any seller.
  if (country !== "FR") {
    const amazon = ["DE", "ES", "IT", "NL", "PL", "SE", "BE", "IE"].includes(country)
      ? "amazon." + (country === "BE" ? "com.be" : country.toLowerCase()) : "amazon.de";
    domains.add(amazon);
    if (!domains.size || local.some(site => site.includes("platforms"))) domains.add("ebay.de");
  }
  return [...domains];
}
