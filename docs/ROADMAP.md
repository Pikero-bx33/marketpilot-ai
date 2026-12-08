# MarketPilot AI roadmap

| Sprint | Outcome | Status |
| --- | --- | --- |
| Sprint 1 | Produce a merchant report from saved evidence with a keyless sample and a verified AI path | Complete |
| Sprint 2 | Produce the first merchant report using live web research | Complete |
| Sprint 3 | Add Save report and Saved reports with MongoDB | Complete |
| Sprint 4 | Identify target markets and discover prospects | Complete |
| Sprint 5 | Find decision-makers and draft outreach for human review | Complete |
| Sprint 6 | Test and polish the portfolio demo | Ready for review |
| Sprint 7A | Accounts | Complete |
| Sprint 7B | Private Saved Reports in MongoDB | Complete |
| Sprint 7C | Signup tracking and private export | Next |
| Sprint 7D | Email verification, password reset, and Vercel release checks | Planned |

Sprint 6 covers the full journey test, evidence and navigation fixes, and a credential-free walkthrough. Sprint 6C documents the setup, walkthrough, and live verification. [Portfolio case study](PORTFOLIO.md) · [Workflow log](WORKFLOW.md)

## Later extension

- Before enabling public live research, use Upstash Redis to enforce a server-side quota of 3 live research actions per signed-in user per day. Adjust the quota after measuring usage and cost.
- Export reports to a Notion CRM.
- Explore LinkedIn integration for contact discovery.
- Record a two-minute screen walkthrough of Try the demo for the portfolio, using the script in docs/PORTFOLIO.md.
