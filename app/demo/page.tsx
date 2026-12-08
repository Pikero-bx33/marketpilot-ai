import type { Metadata } from "next";
import DemoWalkthrough from "./demo-walkthrough";

export const metadata: Metadata = {
  title: "Try the demo · MarketPilot AI",
};

export default function DemoPage() {
  return <DemoWalkthrough />;
}
