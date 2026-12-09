"use client";

import Link from "next/link";
import { useState, useSyncExternalStore, type FormEvent } from "react";

const forms = {
  resend: {
    title: "Verify your email",
    intro: "Check your inbox for a verification link, or request a new one below.",
    button: "Resend verification email",
    endpoint: "send-verification-email",
    success: "If an unverified account uses that email address, we’ll send a verification link.",
  },
  forgot: {
    title: "Forgot your password?",
    intro: "Enter the email address you use for MarketPilot AI.",
    button: "Send reset link",
    endpoint: "request-password-reset",
    success: "If an account uses that email address, we’ll send a password reset link.",
  },
  verify: {
    title: "Verify your email",
    intro: "Confirm your email address to sign in to MarketPilot AI.",
    button: "Verify email",
    endpoint: "complete-verification",
    success: "",
  },
  reset: {
    title: "Reset your password",
    intro: "Choose a new password with at least 8 characters.",
    button: "Reset password",
    endpoint: "reset-password",
    success: "",
  },
} as const;

function readToken() {
  return new URLSearchParams(window.location.hash.slice(1)).get("token");
}

function subscribeToHash(callback: () => void) {
  window.addEventListener("hashchange", callback);
  return () => window.removeEventListener("hashchange", callback);
}

export default function AccountRecoveryForm({ mode, canSendEmail = false }: { mode: keyof typeof forms; canSendEmail?: boolean }) {
  const form = forms[mode];
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [invalidToken, setInvalidToken] = useState<string>();
  const token = useSyncExternalStore(subscribeToHash, readToken, () => undefined);
  const needsToken = mode === "verify" || mode === "reset";
  const badLink = needsToken && (token === null || (token !== undefined && token === invalidToken));

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending || badLink || (needsToken && !token)) return;
    const data = new FormData(event.currentTarget);
    if (mode === "reset" && data.get("newPassword") !== data.get("passwordConfirmation")) {
      setError("Passwords do not match.");
      return;
    }

    setPending(true);
    setError("");
    setSuccess("");
    const body = needsToken ? { token, newPassword: data.get("newPassword") || undefined } : { email: data.get("email") };
    try {
      const response = await fetch(`/api/auth/${form.endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!response.ok) {
        const result = await response.json().catch(() => null) as { code?: string } | null;
        if ((mode === "verify" && response.status === 400) ||
            (mode === "reset" && result?.code === "INVALID_TOKEN")) {
          setInvalidToken(token ?? undefined);
        } else {
          setError(response.status === 429 ? "Too many requests. Wait a moment and try again." :
            "This request could not be completed. Try again later.");
        }
        return;
      }

      if (needsToken) {
        window.location.replace(mode === "verify" ? "/sign-in?status=verified" : "/sign-in?status=password-reset");
      } else {
        setSuccess(form.success);
      }
    } catch {
      setError("This request could not be completed. Try again later.");
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="research account">
      <h1>{form.title}</h1>
      {badLink ? (
        <p className="intro" role="alert">
          This link is invalid or has expired.{" "}
          {canSendEmail ? (
            <><Link href={mode === "verify" ? "/resend-verification" : "/forgot-password"}>
              {mode === "verify" ? "Request a new verification link" : "Request a new password reset link"}
            </Link>.</>
          ) : "Email delivery is currently unavailable."}
        </p>
      ) : (
        <>
          <p className="intro">{form.intro}</p>
          <form className="surface merchant-form" method="post" onSubmit={submit}>
            {!needsToken && (
              <label className="field">
                <span>Email</span>
                <input name="email" type="email" autoComplete="email" maxLength={254} required />
              </label>
            )}
            {mode === "reset" && (
              <>
                <label className="field">
                  <span>New password</span>
                  <input name="newPassword" type="password" autoComplete="new-password" minLength={8} maxLength={128} required />
                </label>
                <label className="field">
                  <span>Confirm new password</span>
                  <input name="passwordConfirmation" type="password" autoComplete="new-password" maxLength={128} required />
                </label>
              </>
            )}
            {error && <p className="field-error" role="alert">{error}</p>}
            {success && <p role="status">{success}</p>}
            <button type="submit" className="primary-button" disabled={pending || (needsToken && !token)}>
              {pending ? "Please wait…" : form.button}
            </button>
          </form>
        </>
      )}
      <p className="intro"><Link href="/sign-in">Back to sign in</Link></p>
    </section>
  );
}
