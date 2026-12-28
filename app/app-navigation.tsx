"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";

export default function AppNavigation({ signedIn }: { signedIn: boolean }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const [logoutPending, setLogoutPending] = useState(false);
  const [logoutError, setLogoutError] = useState(false);
  const links = [
    { href: "/", label: "Research a merchant", color: "merchant" },
    { href: "/target-markets", label: "Find a target market", color: "markets" },
    { href: "/demo", label: "Try the demo", color: "demo" },
    { href: "/saved-reports", label: "Saved reports", color: "saved" },
  ];

  async function logout() {
    setLogoutPending(true);
    setLogoutError(false);
    try {
      const response = await fetch("/api/auth/sign-out", { method: "POST" });
      if (!response.ok) throw new Error("Sign-out failed");
      window.location.replace("/sign-in");
    } catch {
      setLogoutError(true);
      setLogoutPending(false);
    }
  }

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
      {signedIn && <button
        className="app-nav-toggle"
        type="button"
        ref={toggle}
        aria-expanded={open}
        aria-controls="app-nav"
        onClick={() => setOpen(!open)}
      >
        <span className="app-nav-toggle-icon" aria-hidden="true" />
        Menu
      </button>}
      {signedIn && <nav id="app-nav" className="app-nav" aria-label="Main navigation" data-open={open}>
        {links.map(({ href, label, color }) => href === "/" && pathname === "/" ? (
          // Reset the report held in client state when the URL is already the home page.
          <a key={href} href={href} className="app-nav-link" data-color={color} aria-current="page">{label}</a>
        ) : (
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
        <button className="app-nav-link logout-button" type="button" disabled={logoutPending} onClick={logout}>
          {logoutPending ? "Signing out…" : "Sign out"}
        </button>
        {logoutError && <p className="field-error" role="alert">Sign-out failed. Try again.</p>}
      </nav>}
    </div>
  );
}
