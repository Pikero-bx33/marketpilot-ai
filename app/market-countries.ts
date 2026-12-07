import "server-only";

export type MarketCountryOption = { code: string; label: string };

// EU member states, using ISO 3166-1 alpha-2 codes. Resolve display names on the server for hydration.
const euCountryCodes = [
  "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU", "IE",
  "IT", "LV", "LT", "LU", "MT", "NL", "PL", "PT", "RO", "SK", "SI", "ES", "SE",
];

const regionNames = new Intl.DisplayNames("en", { type: "region" });

export const marketCountries: MarketCountryOption[] = euCountryCodes
  .map((code) => ({ code, label: regionNames.of(code) ?? code }))
  .sort((a, b) => a.label.localeCompare(b.label, "en"));

export const marketCountryNames = new Map(marketCountries.map(({ code, label }) => [code, label]));
