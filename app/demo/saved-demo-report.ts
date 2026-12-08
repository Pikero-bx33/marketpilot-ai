"use client";

import { useSyncExternalStore } from "react";
import { z } from "zod";
import { dropshippingCatalogue, type CatalogueCategory } from "../dropshipping-catalogue";
import { savedMerchantEvidence } from "../merchant-evidence";

const storageKey = (userId: string) => `marketpilot:demo-report:v2:${userId}`;
const changeEvent = "marketpilot:demo-report-changed";
const unavailable = Symbol("Browser storage unavailable");
const webUrl = z.url({ protocol: /^https?$/ });
const textEvidence = z.object({ value: z.string(), sourceUrls: z.array(webUrl) });
const demoReportSchema = z.object({
  merchant: z.object({
    name: z.string(),
    legalName: z.string(),
    siren: z.string(),
    siret: z.string(),
    founded: z.string(),
    registrySourceId: z.string(),
    registry: webUrl,
    checked: z.iso.date(),
    checkedLabel: z.string(),
  }),
  markets: z.array(z.object({ name: z.string(), source: webUrl })),
  marketplaceEvidence: z.array(z.object({
    id: z.string(),
    name: z.string(),
    countries: z.string(),
    status: z.string(),
    finding: z.string(),
    sources: z.array(z.object({ id: z.string(), label: z.string(), url: webUrl })),
  })),
  qualification: z.array(z.object({ label: z.string(), status: z.string() })),
  savedCatalogueFit: z.object({
    status: z.enum(["Met", "Not met", "Unknown"]),
    matches: z.array(textEvidence.extend({
      category: z.enum(Object.keys(dropshippingCatalogue.categories) as CatalogueCategory[]),
    })),
    noOverlapEvidence: textEvidence.nullable(),
  }),
  recommendation: z.string(),
  discoveryQuestion: z.string(),
});

function readStorage(userId: string) {
  try {
    return window.localStorage.getItem(storageKey(userId));
  } catch {
    return unavailable;
  }
}

function parseReport(raw: string | null) {
  if (!raw) return null;
  try {
    return demoReportSchema.safeParse(JSON.parse(raw)).data ?? null;
  } catch {
    return null;
  }
}

function subscribe(onChange: () => void) {
  window.addEventListener(changeEvent, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(changeEvent, onChange);
    window.removeEventListener("storage", onChange);
  };
}

export function useSavedDemoReport(userId: string) {
  const raw = useSyncExternalStore(subscribe, () => readStorage(userId), () => undefined);
  return {
    loading: raw === undefined,
    unavailable: raw === unavailable,
    report: typeof raw === "string" ? parseReport(raw) : null,
  };
}

export function saveDemoReport(userId: string) {
  const storage = window.localStorage;
  if (parseReport(storage.getItem(storageKey(userId)))) return;
  storage.setItem(storageKey(userId), JSON.stringify(savedMerchantEvidence));
  window.dispatchEvent(new Event(changeEvent));
}

export function deleteDemoReport(userId: string) {
  window.localStorage.removeItem(storageKey(userId));
  window.dispatchEvent(new Event(changeEvent));
}
