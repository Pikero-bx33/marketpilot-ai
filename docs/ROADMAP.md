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
| Sprint 7C | Sync signups from MongoDB to a private Notion database weekly | Implementation ready for review |
| Sprint 7D | Email verification, password reset, privacy notice, and Vercel release checks | Local tests passed. Live email delivery deferred. |

Sprint 6 covers the full journey test, evidence and navigation fixes, and a credential-free walkthrough. Sprint 6C documents the setup, walkthrough, and live verification. [Portfolio case study](PORTFOLIO.md) · [Workflow log](WORKFLOW.md)

## Later extension

- Before enabling public live research, use Upstash Redis to enforce a server-side quota of 3 live research actions per signed-in user per day. Adjust the quota after measuring usage and cost.
- Export reports to a Notion CRM.
- Create a marketpilotai@gmail.com email address for privacy requests from users.
- Enable Resend with a verified sender domain so users can receive signup verification, verification resend, and password reset emails. Verify real inbox delivery on Vercel before exposing these flows publicly.
- Explore LinkedIn integration for contact discovery.
- Record a two-minute screen walkthrough of Try the demo for the portfolio, using the script in docs/PORTFOLIO.md.
- Track submitted merchant search keywords and link saved reports to their originating search and merchant. Use MongoDB to summarise top searches, most-saved merchants, and the share of searches that lead to a save. Distinguish demo activity from live research. Define retention and update the privacy notice before enabling tracking.
MarketPilot already knows who ran a search and who saved a report. Linking those two actions would show you which merchants users research and which reports they find worth keeping.
  1. Record the search in MongoDB. When a signed-in user submits a merchant search, store the submitted keyword, timestamp, and a unique search ID.
  2. Link it to the saved report. When the user saves a result, keep the search ID and the merchant name on the saved report. The keyword and the merchant can differ if someone searches by a storefront name.
  3. Summarise the activity. Start with top search terms, most-saved merchants, and the share of searches that lead to a save. Distinguish demo activity from live research so the sample merchant doesn’t skew the results.
  Keep raw activity in MongoDB initially. Before enabling the feature, explain what you collect in the privacy notice and decide how long to retain it
