import type { Prospect, ProspectCandidate } from "./prospects";

const key = (text: string) => text.normalize("NFKD").toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");

function hasNumber(text: string, value: number) {
  return text.replace(/(\d)[\s\u00a0\u202f](?=\d{3}\b)/g, "$1")
    .match(/\d+(?:[.,]\d+)?/g)?.some(n => Number(n.replace(",", ".")) === value);
}

export function sellerProspect(candidate: ProspectCandidate, platforms: string[], sources: Set<string>): Prospect | null {
  const { name, profileUrl, offerUrl, rating, reviews, feedbackExcerpt } = candidate;
  if (!sources.has(profileUrl) || !sources.has(offerUrl)) return null;
  const profile = new URL(profileUrl);
  const offer = new URL(offerUrl);
  const platform = platforms.find(domain => profile.hostname === domain || profile.hostname.endsWith("." + domain));
  if (!platform || !(offer.hostname === platform || offer.hostname.endsWith("." + platform))) return null;
  if (profile.pathname === "/" || /\/(?:dp|gp\/product|itm|produits|product|p|marque|stores)\/|\.(?:pdf|jpg|png)$/i.test(profile.pathname)) return null;
  const seller = key(name);
  const operator = key(platform.split(".")[0]);
  if (!seller || name.length > 160 || [operator, operator + "fr", operator + "france"].includes(seller) ||
      !key(candidate.profileTitle).includes(seller) || !key(candidate.sellerLabel).includes(seller)) return null;
  if (!candidate.offer.trim() || !candidate.countryEvidence.trim() || !feedbackExcerpt.trim()) return null;

  const scale = Number(candidate.scale);
  const validScore = rating !== null && scale > 0 && rating > 0 && rating <= scale &&
    hasNumber(feedbackExcerpt, rating) && (hasNumber(feedbackExcerpt, scale) || (scale === 100 && feedbackExcerpt.includes("%")));
  const validReviews = reviews !== null && reviews > 0 && hasNumber(feedbackExcerpt, reviews) &&
    /avis|reviews?|ratings?|feedback|bewertungen|rezensionen|recensioni|valoraciones|opiniones|opinii|ocen|beoordelingen/i.test(feedbackExcerpt);
  if (!validScore && !validReviews) return null;
  return {
    name: name.trim(), profileUrl, platform,
    reason: [candidate.offer, candidate.countryEvidence].join(" "),
    sourceUrls: [...new Set([profileUrl, offerUrl])],
    ...(validScore && { rating, scale }),
    ...(validReviews && { reviews }),
  };
}

export function supportedFeedback(seller: Prospect, text: string) {
  const normalized = text.normalize("NFKC").replace(/\s+/g, " ");
  const name = key(seller.name);
  const matches = normalized.matchAll(/\d+(?:[.,]\d+)?\s*(?:\/\s*(?:5|10|100)\b|%|(?:avis|reviews?|ratings?|bewertungen|recensioni|valoraciones|opiniones|beoordelingen)\b)/gi);
  let score = false;
  let reviews = false;
  for (const match of matches) {
    const nearby = normalized.slice(Math.max(0, match.index - 200), match.index + 100);
    if (!key(nearby).includes(name) || /product reviews|avis produit|avis sur le produit/i.test(nearby)) continue;
    const [value, scale] = match[0].replace(",", ".").match(/\d+(?:\.\d+)?/g) ?? [];
    if (match[0].includes("/") || match[0].includes("%")) {
      if (Number(value) === seller.rating && (match[0].includes("%") ? 100 : Number(scale)) === seller.scale) score = true;
    } else if (Number(value) === seller.reviews) reviews = true;
  }
  if (!score && !reviews) return null;
  return { ...seller, rating: score ? seller.rating : undefined, scale: score ? seller.scale : undefined,
    reviews: reviews ? seller.reviews : undefined };
}

export function topSellers(platforms: string[], candidates: Prospect[]) {
  const score = (seller: Prospect) => (seller.rating ?? 0) / (seller.scale ?? 1);
  return platforms.flatMap(platform => {
    const seen = new Set<string>();
    const profiles = new Set<string>();
    return candidates.filter(item => item.platform === platform)
      .sort((a, b) => score(b) - score(a) || (b.reviews ?? 0) - (a.reviews ?? 0) || a.name.localeCompare(b.name))
      .filter(item => {
        const name = key(item.name);
        if (seen.has(name) || profiles.has(item.profileUrl)) return false;
        seen.add(name);
        profiles.add(item.profileUrl);
        return true;
      }).slice(0, 5);
  });
}
