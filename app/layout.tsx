import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "MarketPilot AI",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>
        <header className="app-header">
          <div className="shell app-header-content">
            <Link href="/" className="brand">
              <span className="brand-mark" aria-hidden="true">↗</span>
              MarketPilot AI
            </Link>
            <nav className="app-nav" aria-label="Main navigation">
              <Link href="/target-markets">Find a target market</Link>
              {process.env.NODE_ENV === "development" && <Link href="/saved-reports">Saved reports</Link>}
            </nav>
          </div>
        </header>
        <main className="shell workspace">{children}</main>
      </body>
    </html>
  );
}
