import type { Metadata } from "next";
import { requireSession } from "../session";
import DemoWalkthrough from "./demo-walkthrough";

export const metadata: Metadata = {
  title: "Try the demo · MarketPilot AI",
};

export default async function DemoPage() {
  const session = await requireSession();
  return <DemoWalkthrough userId={session.user.id} />;
}
