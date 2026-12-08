import type { ReactNode, Ref } from "react";
import Link from "next/link";

const researchDateFormatter = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeZone: "UTC" });

export function formatResearchDate(timestamp: string) {
  return researchDateFormatter.format(new Date(timestamp));
}

export function ReportCitations({ urls }: { urls: string[] }) {
  return (
    <ul className="source-links">
      {urls.map((url) => (
        <li key={url}>
          <a href={url} target="_blank" rel="noreferrer">
            {new URL(url).hostname} <span aria-hidden="true">↗</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

export function QualificationGaps({ gaps }: { gaps: string[] }) {
  if (!gaps.length) return null;

  return <p className="small-note">Still unknown · {gaps.join(", ").toLowerCase()}.</p>;
}

type ReportLayoutProps = {
  title: string;
  subtitle?: string;
  badge: string;
  date: string;
  dateLabel: string;
  formattedDate: string;
  titleRef?: Ref<HTMLHeadingElement>;
  onBack?: () => void;
  backLabel?: string;
  backHref?: string;
  actions?: ReactNode;
  notice?: ReactNode;
  recommendation: ReactNode;
  leftCard: ReactNode;
  rightCard: ReactNode;
  sources?: ReactNode;
  nextAction: ReactNode;
  contacts?: ReactNode;
};

export default function ReportLayout({
  title, subtitle, badge, date, dateLabel, formattedDate, titleRef, onBack, backLabel = "Back to merchant form", backHref, actions,
  notice, recommendation, leftCard, rightCard, sources, nextAction, contacts,
}: ReportLayoutProps) {
  return (
    <article className="report" aria-labelledby="merchant-title">
      <div className="report-toolbar">
        {backHref ? (
          <Link className="back-button" href={backHref}>
            <span aria-hidden="true">←</span> Back to saved reports
          </Link>
        ) : (
          <button className="back-button" type="button" onClick={onBack}>
            <span aria-hidden="true">←</span> {backLabel}
          </button>
        )}
        {actions}
      </div>

      <header className="report-header">
        <div>
          <h1 id="merchant-title" ref={titleRef} tabIndex={-1}>{title}</h1>
          {subtitle && <p className="intro">{subtitle}</p>}
        </div>
        <div className="report-meta">
          <span className="pill sample-pill">{badge}</span>
          <span>{dateLabel} · <time dateTime={date}>{formattedDate}</time></span>
        </div>
      </header>

      {notice}

      <section className="recommendation" aria-labelledby="recommendation">
        {recommendation}
      </section>

      <div className="report-grid">
        <div className="surface report-card">{leftCard}</div>
        <div className="surface report-card">{rightCard}</div>
      </div>

      {sources}

      <section className="surface next-action" aria-labelledby="next-action">
        <h2 id="next-action">Next sales action</h2>
        {nextAction}
      </section>
      {contacts}
    </article>
  );
}
