import type { Metadata } from "next";
import AppNavigation from "./app-navigation";
import { getPageSession } from "./session";
import "./globals.css";

export const metadata: Metadata = {
  title: "MarketPilot AI",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const session = await getPageSession();
  return (
    <html lang="en">
      <body>
        <header className="app-header">
          <div className="shell">
            <AppNavigation signedIn={Boolean(session)} />
          </div>
        </header>
        <main className="shell workspace">{children}</main>
      </body>
    </html>
  );
}
