"use client";

import { useEffect, useRef, useState } from "react";
import { savedCatalogueFit } from "../merchant-evidence";
import OutreachDraft from "../outreach-draft";
import SavedMerchantReport from "../saved-merchant-report";
import CountryFindings from "../target-markets/country-findings";
import ProspectResults from "../target-markets/prospect-results";
import { demoContact, demoMarket, demoProspect } from "./demo-evidence";
import SaveDemoReport from "./save-demo-report";

const steps = ["Market comparison", "Shortlist", "Merchant report", "Contact", "Outreach"] as const;
type Step = typeof steps[number];

export default function DemoWalkthrough({ userId }: { userId: string }) {
  const [step, setStep] = useState<Step>("Market comparison");
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    heading.current?.focus();
  }, [step]);

  return (
    <div className="demo-walkthrough">
      <div className="surface demo-banner">
        <p><strong>Guided demo</strong> · France · Video games</p>
        <p className="small-note">Step {steps.indexOf(step) + 1} of {steps.length} · {step}</p>
      </div>

      {step === "Market comparison" && (
        <section className="report" aria-labelledby="demo-market">
          <div>
            <h1 id="demo-market" ref={heading} tabIndex={-1}>Market comparison</h1>
            <p className="intro">Follow saved evidence for one merchant, then practise drafting outreach for a fictional contact.</p>
          </div>
          <CountryFindings market={demoMarket} countryName="France" onFindProspects={() => setStep("Shortlist")} />
        </section>
      )}

      {step === "Shortlist" && (
        <section className="report" aria-labelledby="demo-shortlist">
          <button type="button" className="back-button" onClick={() => setStep("Market comparison")}>← Back to market comparison</button>
          <h1 id="demo-shortlist" ref={heading} tabIndex={-1}>Shortlist</h1>
          <ProspectResults
            result={{ country: "FR", status: "complete", prospects: [demoProspect] }}
            countryName="France"
            onResearchMerchant={() => setStep("Merchant report")}
          />
        </section>
      )}

      {step === "Merchant report" && (
        <SavedMerchantReport
          aiReport={null}
          titleRef={heading}
          onBack={() => setStep("Shortlist")}
          backLabel="Back to shortlist"
          actions={<SaveDemoReport userId={userId} />}
          contacts={
            <section className="surface next-action" aria-labelledby="demo-report-contact">
              <h2 id="demo-report-contact">Sample contact</h2>
              <p className="intro">Continue with a fictional contact for this merchant.</p>
              <button type="button" className="secondary-button demo-entry" onClick={() => setStep("Contact")}>View sample contact</button>
            </section>
          }
        />
      )}

      {step === "Contact" && (
        <section className="report" aria-labelledby="demo-contact">
          <button type="button" className="back-button" onClick={() => setStep("Merchant report")}>← Back to merchant report</button>
          <h1 id="demo-contact" ref={heading} tabIndex={-1}>Sample contact</h1>
          <div className="surface next-action">
            <h2>{demoContact.name}</h2>
            <p className="intro">{demoContact.role} · {demoContact.employer}</p>
            <p className="small-note"><strong>Fictional contact.</strong> {demoContact.relevance}</p>
            <button type="button" className="secondary-button demo-entry" onClick={() => setStep("Outreach")}>Draft outreach</button>
          </div>
        </section>
      )}

      {step === "Outreach" && (
        <section className="report" aria-labelledby="demo-outreach">
          <button type="button" className="back-button" onClick={() => setStep("Contact")}>← Back to sample contact</button>
          <div>
            <h1 id="demo-outreach" ref={heading} tabIndex={-1}>Outreach drafts</h1>
            <p className="intro">Edit and copy either draft for {demoContact.name}, the fictional demo contact.</p>
          </div>
          <div className="surface next-action">
            <OutreachDraft contact={demoContact} finding={savedCatalogueFit.matches[0]} defaultOpen />
          </div>
          <button type="button" className="back-button" onClick={() => setStep("Market comparison")}>Restart demo</button>
        </section>
      )}
    </div>
  );
}
