import "server-only";

import { createHash } from "node:crypto";
import { MongoClient } from "mongodb";
import { z } from "zod";
import { assessCatalogueFit } from "./dropshipping-catalogue";
import { liveReportSchema, type LiveReport } from "./live-report";

const qualification = liveReportSchema.shape.qualification;
const catalogueFit = qualification.shape.catalogueFit.extend({
  status: z.enum(["Met", "Not met", "Unknown"]),
});

export const reportSnapshotSchema = liveReportSchema.extend({
  merchantName: z.string().min(1).max(160).refine((name) => name.trim().length > 0),
  researchedAt: z.iso.datetime(),
  qualification: qualification.extend({ catalogueFit }),
}).superRefine((report, context) => {
  const { catalogueFit, ...otherQualification } = report.qualification;
  const merchantFindings = [
    ...Object.values(report.identity),
    ...Object.values(otherQualification),
    ...report.markets,
    ...report.findings,
    ...catalogueFit.matches,
    catalogueFit.noOverlapEvidence,
  ];

  const derivedFit = assessCatalogueFit(catalogueFit.matches, catalogueFit.noOverlapEvidence);
  const inconsistentFit = derivedFit.status !== catalogueFit.status ||
    derivedFit.matches.length !== catalogueFit.matches.length ||
    derivedFit.noOverlapEvidence !== catalogueFit.noOverlapEvidence;

  if (
    inconsistentFit ||
    (report.match === "Matched" && !report.matchEvidence) ||
    (report.match !== "Matched" && merchantFindings.some(Boolean))
  ) {
    context.addIssue({ code: "custom", message: "The report has inconsistent qualification or merchant evidence." });
  }

  for (const finding of [report.matchEvidence, ...merchantFindings]) {
    if (!finding) continue;
    if (!finding.value.trim() || !finding.sourceUrls.length || !finding.sourceUrls.every(isWebCitation)) {
      context.addIssue({ code: "custom", message: "Report findings require valid web citations." });
    }
  }
});

function isWebCitation(value: string) {
  try {
    const url = new URL(value);
    return (url.protocol === "https:" || url.protocol === "http:") && !url.username && !url.password;
  } catch {
    return false;
  }
}

type SavedReport = { _id: string; report: LiveReport };
export const savedReportIdSchema = z.string().regex(/^[a-f0-9]{64}$/);
type SavedReportSummary = {
  _id: string;
  report: Pick<LiveReport, "merchantName" | "researchedAt">;
};

const mongoGlobal = globalThis as typeof globalThis & { marketPilotMongo?: MongoClient };

export function allowsSavedReports(host: string | null) {
  return process.env.NODE_ENV === "development" && /^(?:localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/i.test(host ?? "");
}

export function hasSavedReportStorage() {
  return Boolean(process.env.MONGODB_URI?.trim());
}

function collection() {
  const uri = process.env.MONGODB_URI?.trim();
  if (process.env.NODE_ENV !== "development" || !uri) {
    throw new Error("Saved report storage is unavailable.");
  }

  mongoGlobal.marketPilotMongo ??= new MongoClient(uri, { serverSelectionTimeoutMS: 5_000 });
  return mongoGlobal.marketPilotMongo.db().collection<SavedReport>("marketpilot_saved_reports");
}

export async function saveReport(report: LiveReport) {
  const id = createHash("sha256").update(JSON.stringify(report)).digest("hex");
  await collection().updateOne({ _id: id }, { $setOnInsert: { report } }, { upsert: true });
  return id;
}

export async function listSavedReports() {
  return collection().find<SavedReportSummary>({}, {
    projection: { "report.merchantName": 1, "report.researchedAt": 1 },
  }).sort({ "report.researchedAt": -1, _id: 1 }).toArray();
}

export async function findSavedReport(id: string) {
  if (!savedReportIdSchema.safeParse(id).success) return null;

  const saved = await collection().findOne({ _id: id });
  return saved ? reportSnapshotSchema.parse(saved.report) : null;
}

export async function deleteSavedReport(id: string) {
  await collection().deleteOne({ _id: id });
}
