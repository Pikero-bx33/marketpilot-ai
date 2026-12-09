import "server-only";

import { after } from "next/server";

const emailDetails = {
  verification: { path: "/verify-email", subject: "Verify your MarketPilot AI email", action: "verify your email" },
  reset: { path: "/reset-password", subject: "Reset your MarketPilot AI password", action: "reset your password" },
} as const;

export function hasAuthEmailSender() {
  return Boolean(process.env.RESEND_API_KEY?.trim() && process.env.AUTH_EMAIL_FROM?.trim());
}

export function queueAuthEmail(kind: keyof typeof emailDetails, to: string, token: string, baseURL: string) {
  const { path, subject, action } = emailDetails[kind];
  const link = new URL(path, baseURL);
  link.hash = new URLSearchParams({ token }).toString();

  after(async () => {
    try {
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY?.trim()}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: process.env.AUTH_EMAIL_FROM?.trim(),
          to: [to],
          subject,
          text: `Open this link to ${action}:\n\n${link.href}\n\nThis link expires in one hour. If you did not request it, you can ignore this email.`,
        }),
        cache: "no-store",
        redirect: "error",
        signal: AbortSignal.timeout(8_000),
      });
      if (!response.ok) console.error("auth_email_delivery_failed", { kind, status: response.status });
      await response.body?.cancel();
    } catch {
      console.error("auth_email_delivery_failed", { kind });
    }
  });
}
