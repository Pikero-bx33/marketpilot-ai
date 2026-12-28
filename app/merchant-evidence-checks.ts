import { readMarketSource } from "./market-source";
import { marketCountryNames } from "./market-countries";
import { marketplaceNetworks } from "./european-marketplaces";
import { merchantKey, type CitedText } from "./live-report";

const euDomains = new Set([...marketCountryNames.keys()].map(code => code.toLowerCase()));

function brandSlug(url: URL) {
  const host = url.hostname.replace(/^www\./, "");
  if (host === "cdiscount.com") {
    return url.pathname.match(/^\/[^/]+\/m\/([^/]+)\/v-\d+-\d+\.html$/i)?.[1];
  }
  if (host === "manomano.fr") {
    return url.pathname.match(/^\/marque\/([^/]+)-\d+\/?$/i)?.[1];
  }
}

function marketplace(url: URL) {
  const host = url.hostname.replace(/^www\./, "");
  const path = url.pathname.toLowerCase();
  if (brandSlug(url)) return "FR";
  if (host === "cdiscount.com" && /^\/mpv-\d+-[^/]+\.html$/.test(path)) return "FR";
  if (host === "fnac.com" && /^\/vendeur\/[^/]+\/?$/.test(path)) return "FR";
  if (host === "otto.de" && /^\/partner-details\/partner\/\d+\/?$/.test(path)) return "DE";
  if (host === "bol.com" && /^\/(?:fr|nl)\/(?:be|nl)\/s\/[^/]+/.test(path)) return path.slice(4, 6).toUpperCase();
  const [site, country, extra] = host.split(".");
  if (extra || !euDomains.has(country)) return null;
  const code = country.toUpperCase();
  if (site === "allegro" && marketplaceNetworks.Allegro.includes(code) &&
      /^\/(?:uzytkownik|uzivatel|pouzivatel)\/[^/]+\/?$/.test(path)) return code;
  if (site === "emag" && marketplaceNetworks.eMAG.includes(code) && /^\/sellers\/[^/]+\/?$/.test(path)) return code;
  if (site === "kaufland" && marketplaceNetworks.Kaufland.includes(code) && /^\/seller\/[^/]+\/?$/.test(path)) return code;
  if (site === "amazon" && (/^\/stores\/(?:[^/]+\/)?page\/[a-f0-9-]{36}(?:\/|$)/.test(path) ||
      (path === "/sp" && url.searchParams.has("seller")))) return country.toUpperCase();
  if (site === "ebay" && /^\/(?:str|usr)\/[^/]+/.test(path)) return country.toUpperCase();
  if (site === "rakuten" && country === "fr" && /^\/boutique\/[^/]+/.test(path)) return "FR";
  if (site === "manomano" && /^\/vendeur\/[^/]+/.test(path)) return country.toUpperCase();
  return null;
}

export function storefront(entry: CitedText & { countryCode: string; seller: string; kind: string }, names: string[]) {
  if (entry.sourceUrls.length !== 1 || !names.some(name => merchantKey(name) === merchantKey(entry.seller))) return null;
  const url = new URL(entry.sourceUrls[0]);
  const country = marketplace(url);
  if (!country || country !== entry.countryCode || url.protocol !== "https:") return null;
  if (!merchantKey(entry.value).includes(merchantKey(entry.seller))) return null;
  const slug = brandSlug(url);
  if (slug && merchantKey(slug.replaceAll("-", " ")) !== merchantKey(entry.seller)) return null;
  if (!slug && url.hostname.endsWith("cdiscount.com")) {
    const slug = url.pathname.replace(/^\/mpv-\d+-/, "").replace(/\.html$/, "").replaceAll("-", " ");
    if (!merchantKey(slug).includes(merchantKey(entry.seller))) return null;
  }
  const brand = !!slug || url.pathname.toLowerCase().startsWith("/stores/");
  if (brand !== (entry.kind === "Brand store")) return null;
  const label = brand ? "Brand page · seller unconfirmed" : "Seller profile";
  const platform = url.hostname.replace(/^www\./, "");
  return { value: `${marketCountryNames.get(country)} · ${platform} · ${entry.seller} · ${label}`, sourceUrls: entry.sourceUrls };
}

// Reviewed brand pages supplement search only after the French legal unit is confirmed.
export function reviewedBrandPages(siren: string | undefined, names: string[]) {
  if (siren !== "775702673") return [];
  return [
    "https://www.cdiscount.com/jardin/m/karcher/v-1631512-1631512.html",
    "https://www.manomano.fr/marque/karcher-34382196",
  ].flatMap(url => {
    const page = storefront({
      value: "Kärcher", seller: "Kärcher", kind: "Brand store", countryCode: "FR", sourceUrls: [url],
    }, names);
    return page ? [page] : [];
  });
}

export function datedEvidence(entry: CitedText & { date: string }, now: Date, history: boolean) {
  const date = new Date(entry.date);
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== entry.date || date > now) return null;
  const cutoff = new Date(now);
  if (history) cutoff.setUTCFullYear(now.getUTCFullYear() - 2);
  else cutoff.setUTCDate(now.getUTCDate() - 180);
  if (history ? date > cutoff : date < cutoff) return null;
  return { ...entry, value: `${entry.date} · ${entry.value}` };
}

// Historical references are keyed by legal unit, never by a brand name alone.
const archives = new Map([
  ["775702673", {
    date: "2020-11-30",
    value: "A manually reviewed SecteurVert article documents purchases through Kärcher France’s online shop during a November 2020 fundraising campaign.",
    sourceUrls: ["https://www.secteurvert.com/karcher-france-bilan-de-l-operation-caritative-destinee-a-soutenir-la-fondation-de-france-du-16-au-30-novembre-2020/"],
  }],
]);

export async function verifyHistory(
  candidate: (CitedText & { date: string }) | null,
  siren: string | null,
  names: string[],
  now: Date,
  signal: AbortSignal,
) {
  const archive = siren && archives.get(siren);
  if (archive) return datedEvidence(archive, now, true);
  if (!candidate || !datedEvidence(candidate, now, true)) return null;
  const source = await readMarketSource(candidate.sourceUrls[0], signal);
  if (!source) return null;
  const text = merchantKey(source.sections.map(section => section.text).join(" ")).replace(/\s+/g, " ");
  const year = candidate.date.slice(0, 4);
  const mentionsMerchant = names.some(name => text.includes(merchantKey(name)));
  if (!mentionsMerchant || !text.includes(year)) return null;
  const activity = /boutique en ligne|achat en ligne|commande en ligne|online shop|online store|webshop|e-shop/;
  return activity.test(text) ? datedEvidence(candidate, now, true) : null;
}
