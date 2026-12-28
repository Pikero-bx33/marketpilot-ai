import "server-only";

import { z } from "zod";
import type { LiveReport } from "./live-report";

const registerResponse = z.object({
  results: z.array(z.object({
    siren: z.string(),
    nom_raison_sociale: z.string().nullish(),
    date_creation: z.unknown(),
    finances: z.unknown(),
  })),
});

const filedTurnover = z.object({ ca: z.number().int().nonnegative() });
const financialYears = z.record(z.string(), z.unknown());
const dateFormat = new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "UTC" });
const euros = new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });

function legalNameKey(value: string) {
  return value.normalize("NFD").replace(/\p{M}/gu, "").toUpperCase()
    .replace(/[^A-Z0-9 ]/g, " ").trim().replace(/\s+/g, " ")
    .replace(/ (?:SASU|SAS|SARL|EURL|SA|S A|SNC)$/, "");
}

function readSiren(registration: string) {
  // Accept one exact legal-unit number, including spaced or compact formatting.
  const numbers = [...registration.matchAll(/\b\d(?:[\s\u00a0\u202f]*\d){8}\b(?![\s\u00a0\u202f]*\d)/g)]
    .filter(({ index }) => !/\d\s+$/.test(registration.slice(0, index)))
    .map(([number]) => number.replace(/\s/g, ""));
  const unique = [...new Set(numbers)];
  return unique.length === 1 ? unique[0] : null;
}

export async function fillFrenchRegistryGaps(report: LiveReport, signal: AbortSignal) {
  const { identity, qualification } = report;
  if (report.match !== "Matched" || !identity.legalName || !identity.registrationNumber) return;
  if (identity.country && legalNameKey(identity.country.value) !== "FRANCE") return;
  if (/\bSIRET\b/i.test(identity.registrationNumber.value) && !/\bSIREN\b/i.test(identity.registrationNumber.value)) return;

  const siren = readSiren(identity.registrationNumber.value);
  if (!siren) return;
  const query = new URL("https://recherche-entreprises.api.gouv.fr/search");
  query.searchParams.set("q", siren);

  try {
    const response = await fetch(query, {
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.any([signal, AbortSignal.timeout(5_000)]),
    });
    if (!response.ok) return;
    const parsed = registerResponse.safeParse(await response.json());
    if (!parsed.success) return;
    const matches = parsed.data.results.filter((entry) => entry.siren === siren);
    if (matches.length !== 1) return;
    const [{ nom_raison_sociale: legalName, date_creation: created, finances }] = matches;
    if (!legalName || legalNameKey(legalName) !== legalNameKey(identity.legalName.value)) return;

    const sourceUrls = [query.href];
    identity.legalName = { value: legalName, sourceUrls };
    identity.country = { value: "France", sourceUrls };
    if (typeof created === "string" && /^\d{4}-\d{2}-\d{2}$/.test(created)) {
      const date = new Date(created);
      if (Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === created && date <= new Date()) {
        identity.founded = { value: created === "1900-01-01"
          ? "1 January 1900 · Registry date, exact founding date uncertain"
          : dateFormat.format(date), sourceUrls };
      }
    }

    const years = financialYears.safeParse(finances);
    if (!years.success) return siren;
    for (const year of Object.keys(years.data).sort().reverse()) {
      if (!/^(?:19|20)\d{2}$/.test(year) || Number(year) > new Date().getUTCFullYear()) continue;
      const account = filedTurnover.safeParse(years.data[year]);
      if (!account.success) continue;
      qualification.turnover = {
        value: `${euros.format(account.data.ca)} · FY ${year}`,
        status: "Evidenced",
        sourceUrls,
      };
      break;
    }
    return siren;
  } catch {
    // Keep the search report usable if the public register is unavailable.
  }
}
