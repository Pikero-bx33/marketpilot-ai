"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";

export default function AppNavigation({ showSavedReports }: { showSavedReports: boolean }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const links = [
    { href: "/", label: "Research a merchant", color: "merchant" },
    { href: "/target-markets", label: "Find a target market", color: "markets" },
    { href: "/demo", label: "Try the demo", color: "demo" },
    ...(showSavedReports ? [{ href: "/saved-reports", label: "Saved reports", color: "saved" }] : []),
  ];

  return (
    <div className="app-navigation" onKeyDown={(event) => {
      if (event.key === "Escape" && open) {
        setOpen(false);
        toggle.current?.focus();
      }
    }}>
      {/* A document navigation also clears an in-place merchant report at /. */}
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
      <a href="/" className="brand" aria-label="MarketPilot AI home">
        <span className="brand-mark" aria-hidden="true">↗</span>
        MarketPilot AI
      </a>
      <button
        className="app-nav-toggle"
        type="button"
        ref={toggle}
        aria-expanded={open}
        aria-controls="app-nav"
        onClick={() => setOpen(!open)}
      >
        <span className="app-nav-toggle-icon" aria-hidden="true" />
        Menu
      </button>
      <nav id="app-nav" className="app-nav" aria-label="Main navigation" data-open={open}>
        {links.map(({ href, label, color }) => (
          <Link
            key={href}
            href={href}
            className="app-nav-link"
            data-color={color}
            aria-current={pathname === href ? "page" : pathname.startsWith(`${href}/`) ? "location" : undefined}
            onNavigate={() => setOpen(false)}
          >
            {label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
