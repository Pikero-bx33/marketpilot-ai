"use client";

import { useEffect, useRef, useState } from "react";
import type { ContactResearchInput, ContactResearchResult } from "./contact-research";
import type { OutreachFinding } from "./outreach-copy";
import OutreachDraft from "./outreach-draft";
import { ReportCitations } from "./report-layout";

export default function RelevantContacts({ merchant, outreachFinding }: {
  merchant: ContactResearchInput;
  outreachFinding?: OutreachFinding;
}) {
  const [result, setResult] = useState<ContactResearchResult | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const request = useRef<AbortController | null>(null);

  useEffect(() => () => request.current?.abort(), []);

  async function findContacts() {
    const controller = new AbortController();
    request.current = controller;
    setPending(true);
    setError("");
    setResult(null);
    const fallback = "Contact research could not be completed. Try again.";
    try {
      const response = await fetch("/api/contact-research", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(merchant),
        signal: controller.signal,
      });
      if (!response.ok) {
        const { error } = await response.json() as { error?: string };
        setError(error || fallback);
        return;
      }
      setResult(await response.json() as ContactResearchResult);
    } catch {
      if (!controller.signal.aborted) setError(fallback);
    } finally {
      if (!controller.signal.aborted) setPending(false);
    }
  }

  return (
    <section className="surface next-action" aria-labelledby="relevant-contacts">
      <h2 id="relevant-contacts">Relevant contacts</h2>
      <button className="secondary-button" type="button" disabled={pending} onClick={findContacts}>
        Find relevant contacts
      </button>
      {pending && <p className="small-note" role="status">Searching public sources for current roles…</p>}
      {error && <p className="field-error" role="alert">{error}</p>}
      {result && (
        <div className="contact-results">
          {result.contacts.length ? (
            <ol className="contact-list" aria-label="Verified contacts">
              {result.contacts.map((contact) => (
                <li key={contact.name}>
                  <h3>{contact.name}</h3>
                  <p>{contact.role} · {contact.employer}</p>
                  <span className={`pill ${contact.label === "Potential decision-maker" ? "met-pill" : "sample-pill"}`}>{contact.label}</span>
                  <p>{contact.relevance}</p>
                  <ReportCitations urls={contact.sourceUrls} />
                  {contact.email && (
                    <div className="contact-detail">
                      <p>Work email · {contact.email.value}</p>
                      <ReportCitations urls={contact.email.sourceUrls} />
                    </div>
                  )}
                  {contact.phone && (
                    <div className="contact-detail">
                      <p>Work phone · {contact.phone.value}</p>
                      <ReportCitations urls={contact.phone.sourceUrls} />
                    </div>
                  )}
                  <OutreachDraft contact={contact} finding={outreachFinding} />
                </li>
              ))}
            </ol>
          ) : (
            <p role="status">No person could be verified. Look for a <strong>{result.suggestedRole?.toLowerCase()}</strong>.</p>
          )}
        </div>
      )}
    </section>
  );
}
