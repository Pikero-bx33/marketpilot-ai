import type { Metadata } from "next";
import AppNavigation from "./app-navigation";
import "./globals.css";

export const metadata: Metadata = {
  title: "MarketPilot AI",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>
        <header className="app-header">
          <div className="shell">
            <AppNavigation showSavedReports={process.env.NODE_ENV === "development"} />
          </div>
        </header>
        <main className="shell workspace">{children}</main>
      </body>
    </html>
  );
}
