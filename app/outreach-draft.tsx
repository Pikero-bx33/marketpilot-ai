"use client";

import { useId, useState, type ChangeEvent } from "react";
import type { RelevantContact } from "./contact-research";
import { createOutreachDraft, type OutreachFinding } from "./outreach-copy";
import { ReportCitations } from "./report-layout";

const fields = [
  { key: "subject", label: "Email subject", copyLabel: "Copy subject", rows: 0 },
  { key: "body", label: "Email body", copyLabel: "Copy body", rows: 7 },
  { key: "linkedin", label: "LinkedIn message", copyLabel: "Copy LinkedIn message", rows: 4 },
] as const;

function calendlyLink(input: string) {
  try {
    const url = new URL(input.trim());
    if (url.protocol === "https:" && ["calendly.com", "www.calendly.com"].includes(url.hostname) &&
      !url.port && !url.username && !url.password && url.pathname !== "/") return url.href;
  } catch {
    return null;
  }
  return null;
}

export default function OutreachDraft({ contact, finding, defaultOpen = false }: {
  contact: RelevantContact;
  finding?: OutreachFinding;
  defaultOpen?: boolean;
}) {
  const id = useId();
  const [open, setOpen] = useState(defaultOpen);
  const [status, setStatus] = useState("");
  const [calendarInput, setCalendarInput] = useState("");
  const [insertedCalendar, setInsertedCalendar] = useState("");
  const [{ draft: initialDraft, evidence }] = useState(() => createOutreachDraft({ contact, finding }));
  const [draft, setDraft] = useState(initialDraft);

  function insertCalendar() {
    const link = calendlyLink(calendarInput);
    if (!link) {
      setStatus("Enter your full Calendly event link.");
      return;
    }
    const insert = (text: string) => {
      if (text.includes(link)) return text;
      if (insertedCalendar && text.includes(insertedCalendar)) return text.replace(insertedCalendar, link);
      if (text.includes("my Calendly")) return text.replace("my Calendly", `my Calendly (${link})`);
      const askIndex = text.lastIndexOf("?");
      return askIndex === -1
        ? `${text.trimEnd()}\n\n${link}`
        : `${text.slice(0, askIndex + 1)} (${link})${text.slice(askIndex + 1)}`;
    };
    setDraft((current) => ({ ...current, body: insert(current.body), linkedin: insert(current.linkedin) }));
    setInsertedCalendar(link);
    setStatus("Calendly link added to both drafts.");
  }

  async function copy(value: string, label: string) {
    try {
      await navigator.clipboard.writeText(value);
      setStatus(`${label} copied.`);
    } catch {
      setStatus(`Select the ${label.toLowerCase()} to copy it manually.`);
    }
  }

  return (
    <div className="outreach-draft">
      <button
        className="secondary-button"
        type="button"
        aria-expanded={open}
        aria-controls={open ? `${id}-editor` : undefined}
        aria-label={`${open ? "Hide draft for" : "Draft outreach for"} ${contact.name}`}
        onClick={() => {
          setOpen(!open);
          setStatus("");
        }}
      >
        {open ? "Hide draft" : "Draft outreach"}
      </button>
      {open && (
        <section className="outreach-editor" id={`${id}-editor`} aria-label={`Outreach draft for ${contact.name}`}>
          <div className="outreach-evidence">
            <p><strong>Evidence used</strong></p>
            <p>{evidence.value}</p>
            <ReportCitations urls={evidence.sourceUrls} />
          </div>
          {fields.map(({ key, label, copyLabel, rows }) => {
            const props = {
              id: `${id}-${key}`,
              value: draft[key],
              onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
                const { value } = event.target;
                setDraft((current) => ({ ...current, [key]: value }));
                setStatus("");
              },
            };
            return (
              <div className="field" key={key}>
                <div className="outreach-field-heading">
                  <label htmlFor={props.id}>{label}</label>
                  <button className="secondary-button" type="button" disabled={!draft[key].trim()} onClick={() => copy(draft[key], label)}>
                    {copyLabel}
                  </button>
                </div>
                {rows ? <textarea {...props} rows={rows} /> : <input {...props} type="text" />}
              </div>
            );
          })}
          {contact.label === "Potential decision-maker" && (
            <details className="outreach-calendar">
              <summary>Add a Calendly link</summary>
              <div className="field">
                <label htmlFor={`${id}-calendar`}>Your Calendly event link</label>
                <input id={`${id}-calendar`} type="url" value={calendarInput} onChange={(event) => setCalendarInput(event.target.value)} />
                <button className="secondary-button" type="button" onClick={insertCalendar}>Insert link</button>
              </div>
            </details>
          )}
          <p className="small-note" role="status">{status || "Review and edit before sending."}</p>
        </section>
      )}
    </div>
  );
}
