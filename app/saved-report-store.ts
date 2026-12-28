import "server-only";

import { createHash } from "node:crypto";
import { MongoServerError } from "mongodb";
import { z } from "zod";
import { assessCatalogueFit } from "./dropshipping-catalogue";
import { citedText, liveReportSchema, type LiveReport } from "./live-report";
import { getMongoClient } from "./mongodb";

const qualification = liveReportSchema.shape.qualification;
const catalogueFit = qualification.shape.catalogueFit.extend({
  status: z.enum(["Met", "Not met", "Unknown"]),
});

export const reportSnapshotSchema = liveReportSchema.extend({
  spendingLimitReached: z.boolean().optional(),
  findings: z.array(citedText),
  news: liveReportSchema.shape.news.default([]),
  groupTurnover: liveReportSchema.shape.groupTurnover.default(null),
  merchantName: z.string().min(1).max(160).refine((name) => name.trim().length > 0),
  researchedAt: z.iso.datetime(),
  qualification: qualification.extend({ catalogueFit }),
}).omit({ history: true }).superRefine((report, context) => {
  const { catalogueFit, ...otherQualification } = report.qualification;
  const merchantFindings = [
    ...Object.values(report.identity),
    ...Object.values(otherQualification),
    ...report.markets,
    ...report.findings,
    ...report.news,
    report.groupTurnover,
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

type SavedReport = { _id: string; userId: string; report: LiveReport };
export const savedReportIdSchema = z.string().regex(/^[a-f0-9]{64}$/);
type SavedReportSummary = {
  _id: string;
  report: Pick<LiveReport, "merchantName" | "researchedAt">;
};

async function collection() {
  const client = await getMongoClient();
  if (!client) throw new Error("Saved report storage is unavailable.");
  return client.db().collection<SavedReport>("marketpilot_saved_reports");
}

export async function saveReport(userId: string, report: LiveReport) {
  const _id = createHash("sha256").update(JSON.stringify([userId, report])).digest("hex");
  const ownedReport = { _id, userId };
  const reports = await collection();
  try {
    await reports.updateOne(ownedReport, { $setOnInsert: { report } }, { upsert: true });
  } catch (error) {
    // Two tabs may save the same snapshot at once.
    if (!(error instanceof MongoServerError) || error.code !== 11000 ||
        !await reports.findOne(ownedReport, { projection: { _id: 1 } })) throw error;
  }
  return _id;
}

export async function listSavedReports(userId: string) {
  const reports = await collection();
  return reports.find<SavedReportSummary>({ userId }, {
    projection: { "report.merchantName": 1, "report.researchedAt": 1 },
  }).sort({ "report.researchedAt": -1, _id: 1 }).toArray();
}

export async function findSavedReport(userId: string, id: string) {
  if (!savedReportIdSchema.safeParse(id).success) return null;

  const reports = await collection();
  const saved = await reports.findOne({ _id: id, userId });
  return saved ? reportSnapshotSchema.parse(saved.report) : null;
}

export async function deleteSavedReport(userId: string, id: string) {
  const reports = await collection();
  return (await reports.deleteOne({ _id: id, userId })).deletedCount === 1;
}
