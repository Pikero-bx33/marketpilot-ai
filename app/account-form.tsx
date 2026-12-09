"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { jobFunctions } from "./account-fields";

function PasswordField({ signup, confirmation = false }: { signup: boolean; confirmation?: boolean }) {
  const [visible, setVisible] = useState(false);
  const id = confirmation ? "account-password-confirmation" : "account-password";
  const showHint = signup && !confirmation;

  return (
    <div className="field">
      <label htmlFor={id}>{confirmation ? "Confirm password" : "Password"}</label>
      <div className="password-input">
        <input
          id={id}
          name={confirmation ? "passwordConfirmation" : "password"}
          type={visible ? "text" : "password"}
          autoComplete={signup ? "new-password" : "current-password"}
          minLength={showHint ? 8 : undefined}
          maxLength={128}
          required
          aria-describedby={showHint ? "password-hint" : undefined}
        />
        <button
          className="password-toggle"
          type="button"
          aria-controls={id}
          aria-label={`${visible ? "Hide" : "Show"} password${confirmation ? " confirmation" : ""}`}
          onClick={() => setVisible((value) => !value)}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z" />
            <circle cx="12" cy="12" r="2.5" />
            {visible && <path d="M3 3l18 18" />}
          </svg>
        </button>
      </div>
      {showHint && <span className="small-note" id="password-hint">Use at least 8 characters.</span>}
    </div>
  );
}

export default function AccountForm({
  signup = false, notice, showRecoveryLinks = false, requireEmailVerification = true,
}: { signup?: boolean; notice?: string; showRecoveryLinks?: boolean; requireEmailVerification?: boolean }) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const form = new FormData(event.currentTarget);
    const fields = Object.fromEntries(form);
    if (signup) {
      fields.name = `${fields.firstName} ${fields.lastName}`.trim();
      if (!fields.company) delete fields.company;
      if (!fields.jobFunction) delete fields.jobFunction;
    }

    setPending(true);
    setError("");
    try {
      const path = signup ? "sign-up" : "sign-in";
      const response = await fetch(`/api/auth/${path}/email`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(fields),
      });
      if (!response.ok) {
        const result = await response.json().catch(() => null) as { message?: string; code?: string } | null;
        const verificationMessage = showRecoveryLinks
          ? "Verify your email before signing in. You can resend the verification email below."
          : "Verify your email before signing in.";
        if (result?.code === "EMAIL_DELIVERY_UNAVAILABLE" && signup) {
          setError("Sign-up is paused because verification emails are unavailable. Try again later.");
        } else if (result?.code === "EMAIL_NOT_VERIFIED") {
          setError(verificationMessage);
        } else {
          setError(response.status >= 500 ? "Accounts are unavailable right now. Try again." :
            result?.message || (signup ? "Check your sign-up details." : "Check your email and password."));
        }
        return;
      }
      window.location.replace(signup && requireEmailVerification ? "/resend-verification" : "/");
    } catch {
      setError("Accounts are unavailable right now. Try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="research account">
      <h1>{signup ? "Sign up" : "Sign in"}</h1>
      <p className="intro">
        {signup ? (requireEmailVerification ? "Create your account and verify your email before signing in." :
          "Create your MarketPilot AI account to get started.") : "Sign in to MarketPilot AI."}
      </p>
      {notice && <p className="intro" role="status">{notice}</p>}
      <form className="surface merchant-form" method="post" onSubmit={submit}>
        {signup && (
          <div className="account-name-fields">
            <label className="field">
              <span>First name</span>
              <input name="firstName" autoComplete="given-name" maxLength={80} required />
            </label>
            <label className="field">
              <span>Last name</span>
              <input name="lastName" autoComplete="family-name" maxLength={80} required />
            </label>
          </div>
        )}
        <label className="field">
          <span>Email</span>
          <input name="email" type="email" autoComplete="email" maxLength={254} required />
        </label>
        <PasswordField signup={signup} />
        {signup && (
          <>
            <PasswordField signup confirmation />
            <label className="field">
              <span>Company <span className="optional">(optional)</span></span>
              <input name="company" autoComplete="organization" maxLength={160} />
            </label>
            <label className="field">
              <span>Job function <span className="optional">(optional)</span></span>
              <select name="jobFunction" defaultValue="">
                <option value="">Select a job function</option>
                {jobFunctions.map((job) => <option key={job}>{job}</option>)}
              </select>
            </label>
          </>
        )}
        {error && <p className="field-error" role="alert">{error}</p>}
        {signup && <p className="small-note">Read the <Link href="/privacy">privacy notice</Link> before signing up.</p>}
        <button className="primary-button" type="submit" disabled={pending}>
          {signup ? (pending ? "Creating account…" : "Sign up") : (pending ? "Signing in…" : "Sign in")}
        </button>
      </form>
      <p className="intro">{signup ? <>Already have an account? <Link href="/sign-in">Sign in</Link>.</> :
        <>Don’t have an account yet? <Link href="/sign-up">Sign up</Link>.</>}</p>
      {!signup && showRecoveryLinks && (
        <p className="intro">
          <Link href="/forgot-password">Forgot your password?</Link>{" · "}
          <Link href="/resend-verification">Resend verification email</Link>
        </p>
      )}
    </section>
  );
}
