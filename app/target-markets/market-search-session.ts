import { dropshippingCatalogue, type CatalogueCategory } from "../dropshipping-catalogue";
import type { MarketCountryOption } from "../market-countries";
import type { MarketResearchReport } from "../market-research";
import type { ProspectSearch } from "./prospect-results";

export const marketSearchParam = "marketSearch";
const storagePrefix = "marketpilot:market-search:v1:";
const inMemory = new Map<string, string>();

export type MarketSearchSnapshot = {
  category: CatalogueCategory;
  countries: string[];
  report: MarketResearchReport;
  shortlist: Extract<ProspectSearch, { status: "complete" }> | null;
};

export function marketSearchId(value: unknown) {
  return typeof value === "string" && /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(value) ? value : null;
}

export function readMarketSearch(id: string | null) {
  if (!id) return null;
  try {
    return window.sessionStorage.getItem(storagePrefix + id) ?? inMemory.get(id) ?? null;
  } catch {
    return inMemory.get(id) ?? null;
  }
}

export function parseMarketSearch(serialized: string | null, countryOptions: MarketCountryOption[]): MarketSearchSnapshot | null {
  if (!serialized) return null;
  try {
    const { category, countries, report, shortlist } = JSON.parse(serialized) as MarketSearchSnapshot;
    if (!Array.isArray(countries) || countries.length !== 3 ||
      !countries.every((code) => code === "" || countryOptions.some((country) => country.code === code)) ||
      !report || !Object.hasOwn(dropshippingCatalogue.categories, category) || report.category !== category ||
      !Array.isArray(report.markets) || report.markets.map(({ code }) => code).join() !== countries.filter(Boolean).join()) return null;

    if (shortlist && (shortlist.status !== "complete" || !Array.isArray(shortlist.prospects) ||
      !countries.filter(Boolean).includes(shortlist.country))) return null;

    return { category, countries, report, shortlist };
  } catch {
    return null;
  }
}

export function saveMarketSearch(snapshot: MarketSearchSnapshot) {
  const id = window.crypto.randomUUID();
  const serialized = JSON.stringify(snapshot);
  try {
    window.sessionStorage.setItem(storagePrefix + id, serialized);
  } catch {
    inMemory.set(id, serialized);
  }

  const url = new URL(window.location.href);
  url.searchParams.set(marketSearchParam, id);
  window.history.replaceState(null, "", url);
  return id;
}
