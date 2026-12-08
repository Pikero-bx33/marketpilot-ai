type NumericClaim = { amount: string; period: string; measure: string };
export type SourceDocument = { context: string; sections: { text: string; page?: number }[] };

const currency = "(?:€|eur|usd|gbp|pln|czk|sek|dkk|huf|ron|bgn|£|\\$|zł|euros?)";
const scale = "(?:milliards?|milliardes?|millions?|mill[oó]n(?:es)?|milioni?|migliaia|billion(?:s)?|thousand(?:s)?|mrd|mio|[mbk])";
const numeric = String.raw`[-+]?(?:\d{1,3}(?:[., '\u2019]\d{3})+(?:[.,]\d+)?|\d+(?:[.,]\d+)?)(?!\d)`;
const figures = new RegExp(
  `(?<![\\p{L}\\d.,])(?:(?<prefix>${currency})\\s*)?(?<number>${numeric})(?:\\s*(?<scale>${scale})(?![\\p{L}\\d]|\\.\\d))?(?:\\s*(?:d['’]\\s*)?(?<suffix>${currency}|%|percent|pour cent)(?![\\p{L}\\d]))?`,
  "giu",
);

function numberValue(value: string) {
  const clean = value.replace(/[ '\u2019]/g, "");
  const separators = clean.match(/[.,]/g);
  if (!separators) return Number(clean);
  if (separators.every((separator) => separator === separators[0]) &&
    /^[+-]?[1-9]\d{0,2}(?:[.,]\d{3})+$/.test(clean)) return Number(clean.replace(/[.,]/g, ""));
  const decimal = Math.max(clean.lastIndexOf("."), clean.lastIndexOf(","));
  return Number(`${clean.slice(0, decimal).replace(/[.,]/g, "")}.${clean.slice(decimal + 1)}`);
}

function figureUnit(token: string | undefined) {
  if (!token) return "count";
  if (["€", "euro", "euros"].includes(token)) return "eur";
  if (token === "$") return "usd";
  if (token === "£") return "gbp";
  if (token === "zł") return "pln";
  if (["%", "percent", "pour cent"].includes(token)) return "percent";
  return token;
}

function readFigures(text: string) {
  return [...text.normalize("NFKC").toLowerCase().matchAll(figures)].flatMap((match) => {
    const { prefix, number, scale, suffix } = match.groups ?? {};
    const unit = figureUnit(prefix ?? suffix);
    if (prefix && suffix && figureUnit(suffix) !== unit) return [];
    const multiplier = !scale ? 1 : /^(?:b|billion|milliard|mrd)/.test(scale) ? 1_000_000_000
      : /^(?:k|thousand|migliaia)/.test(scale) ? 1000 : 1_000_000;
    const value = numberValue(number) * multiplier;
    return Number.isFinite(value) ? [{ value, unit, index: match.index, length: match[0].length }] : [];
  });
}

function cleanText(text: string) {
  return text.replace(/\s+/g, " ").trim().normalize("NFKC");
}

export function numericDemandPassages(claim: NumericClaim, document: SourceDocument) {
  const expected = readFigures(claim.amount);
  const years = [...claim.period.matchAll(/\b(?:19|20)\d{2}\b/g)].map(([year]) => year);
  if (expected.length !== 1 || !years.length) return [];

  const [figure] = expected;
  if ((claim.measure === "spending" && ["count", "percent"].includes(figure.unit)) ||
    (claim.measure === "unitsSold" && figure.unit !== "count")) return [];
  const context = cleanText(document.context).slice(0, 360);
  return document.sections.flatMap(({ text: section, page }) => {
    const text = cleanText(section);
    return readFigures(text).flatMap(({ value, unit, index, length }) => {
      if (value !== figure.value || unit !== figure.unit) return [];
      const nearby = text.slice(Math.max(0, index - 650), index + length + 550);
      const pageHeading = page && index > 1050 ? text.slice(0, 400) : "";
      const passage = [context, pageHeading, nearby].filter(Boolean).join("\n\n");
      if (!years.every((year) => new RegExp(`\\b${year}\\b`).test(passage))) return [];
      return [{ text: passage, page }];
    });
  });
}
