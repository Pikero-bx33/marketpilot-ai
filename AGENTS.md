# MarketPilot AI

MarketPilot AI is a mobile-first sales acquisition app for the owner's portfolio and a project for learning how to build with AI. The app is designed to help a person research markets, identify prospects, and prepare evidence-backed outreach drafts for review.

## Sales acquisition funnel

1. Identify candidate markets and record the evidence for demand, fit, and open questions.
2. Select a market and define the ideal customer profile, including what qualifies a prospect.
3. Find candidate companies and relevant contacts, recording sources and any missing details.
4. Qualify prospects against the profile and identify a reason to reach out using verified information.
5. Draft outreach for human review, with the supporting evidence and any unresolved details visible to the reviewer.

## Decision workflow

**Goal → Decision with a brief rationale → Tool → Observation → Next decision → Result**

- **Goal** Define the question or outcome and what would count as success.
- **Decision** Choose the next action and briefly explain why it serves the goal.
- **Tool** Use the tool or source needed to carry out that action.
- **Observation** Record what the tool returned and cite the evidence behind factual claims. Mark unknowns and distinguish inferences from verified facts.
- **Next decision** Use the observation to decide whether to continue, verify a claim, revise the approach, or stop. Repeat the tool and observation steps as needed.
- **Result** Summarize the outcome, cite supporting evidence, and carry forward unresolved questions.

## Guardrails

- Cite evidence throughout the funnel. Attach a source link or internal reference to factual claims that influence a decision or appear in an outreach draft.
- Mark missing, stale, or conflicting information as unknown when it cannot be verified. Keep assumptions explicit and leave unsupported personalization out of drafts.
- Keep outreach under human control. Present drafts and their evidence for review. A person decides whether to edit or send each message. The app's funnel ends at the draft and review stage.

## Accounts and access

- Require a signed-in account for the app, including **Try the demo**. Require verified email by default. The server setting `AUTH_REQUIRE_EMAIL_VERIFICATION=false` allows unverified accounts to sign in. Sign-in, sign-up, email verification, password recovery, the privacy notice, and Better Auth's authentication endpoints are public entry points.
- Verify sessions on the server for private pages, API routes, and server actions. Client state and navigation visibility are only presentation controls.
- Authenticate the signup Cron endpoint with `CRON_SECRET` before connecting to MongoDB or Notion.
- Derive saved report ownership from the verified session. Scope lists, reads, and deletions to that account, and leave legacy reports without an owner unavailable.

See [the workflow log](docs/WORKFLOW.md) for verified setup and technical decisions.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
