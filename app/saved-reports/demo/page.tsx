import { requireSession } from "../../session";
import SavedDemoReportView from "./saved-demo-report-view";

export default async function SavedDemoReportPage() {
  const session = await requireSession();
  return <SavedDemoReportView userId={session.user.id} />;
}
