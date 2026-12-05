# MarketPilot AI workflow log

See [the roadmap](ROADMAP.md) for sprint outcomes and what comes next.

## Sprint 0 — Project setup

The workspace started empty. The initial local commit, `a63d847` (`Initialize MarketPilot AI`), added a Next.js 16.5.0 starter with the App Router, TypeScript, Tailwind CSS 4.3.3, ESLint, and an npm lockfile. The [home page](../app/page.tsx) displays a single MarketPilot AI heading. [Package manifest](../package.json) · [npm lockfile](../package-lock.json)

| Check | Observed result |
| --- | --- |
| `next dev --webpack --hostname 127.0.0.1` | The dev server started, and `GET /` returned HTTP 200 with the MarketPilot AI heading. The server was stopped after verification. |
| `npm run lint` | ESLint exited successfully. |
| `npm run build` | The production build completed with webpack, passed TypeScript checks, and prerendered `/` as a static route. |
| `git check-ignore .env .env.local .env.production` | Git matched all three paths against the `.env*` rule in [`.gitignore`](../.gitignore). |

### webpack and Tailwind CSS

The initial Turbopack production build failed when its CSS worker tried to bind a local port. Both development and production scripts were switched to webpack so they use the same bundler. Tailwind CSS runs through `@tailwindcss/postcss`. The checks above passed with this configuration. [Package scripts](../package.json) · [PostCSS configuration](../postcss.config.mjs)

### ESLint

The generated starter used ESLint 10. npm reported peer dependency warnings because the import, React, and JSX accessibility plugins bundled by `eslint-config-next` declared compatibility through ESLint 9. The starter therefore uses ESLint `^9`, which resolved to 9.39.5 and passed `npm run lint`. npm flagged that release as unsupported during setup. A compatible upgrade path remains unverified. [Package manifest](../package.json) · [ESLint configuration](../eslint.config.mjs) · [npm lockfile](../package-lock.json)

## Sprint 1A — Project instructions and workflow log

This sprint expanded the project instructions in [AGENTS.md](../AGENTS.md) (`3163400`) and drafted this workflow log, which entered Git with the sample report (`87f18d5`). The instructions define MarketPilot AI as a mobile-first sales acquisition portfolio and AI learning project. They outline the funnel from market identification to outreach drafts for human review and set the workflow as goal → decision with a brief rationale → tool → observation → next decision → result. Agents cite evidence, mark unknowns, and keep outreach under human control.

The documentation review checked Markdown links and whitespace and confirmed that the generated Next.js instructions were preserved.

## Sprint 1B — Sample merchant report

**Goal** Build one mobile-first merchant form and sample report using the supplied wireframe and the Jeux Video Du Net evidence checked on 4 December 2026.

**Decision** Keep the two states on `/` and use the [local evidence fixture](../app/merchant-evidence.ts) so the recommendation can be reproduced from the supplied snapshot. The optional URL stays in the form. The [sample report](../app/merchant-research.tsx) cites the register and marketplace sources and flags turnover, two years of online selling, country-level transactions, integration capacity, and supplier interest as unknown.

**Tool and observation** Ran the checks below against the production build and visually inspected screenshots from both viewports.

| Check | Observed result |
| --- | --- |
| Chrome at 375 × 812 | Form and report fit without horizontal overflow. Report cards stack in reading order. |
| Chrome at 1440 × 900 | Form and report fit without horizontal overflow. Qualification and identity sit beside marketplace evidence and markets. |
| Form and report interactions at both widths | The supported merchant opened one sample report. Unsupported names and malformed URLs were rejected. Sources expanded, and returning to the form restored focus and retained the inputs. The tested flow made no external requests. |
| `npm run lint` | Passed. |
| `npm run build` | Passed, including TypeScript checks and static prerendering of `/`. |

**Next decision and result** Stop for review. The report recommends a discovery conversation for the fictional offer and ends with a question for a human to review before outreach.

## Sprint 1C — AI report from saved evidence

**Goal** Add a separate AI report for Jeux Video Du Net and keep the sample usable without API credentials.

**Decision** Keep the sample local. The [server route](../app/api/ai-report/route.ts) sends only the saved fixture to `gpt-4.1-mini` via the Responses API and uses Structured Outputs with Zod. The model chooses a preliminary recommendation, selects cited findings, and proposes a discovery question for human review. The server rejects unknown or mismatched IDs. The shared layout renders the factual text and links from the fixture, and unsupported qualification fields stay Unknown. [Structured Outputs documentation](https://developers.openai.com/api/docs/guides/structured-outputs)

The locked OpenAI SDK requires Node.js 22 or later. [npm lockfile](../package-lock.json)

**Tool and observation** Reinstalled dependencies from the lockfile after local dependency reads timed out, then ran lint, the production build, and Chrome checks against the built app. The mocked AI check used a local HTTP server through the OpenAI SDK.

| Check | Observed result |
| --- | --- |
| `npm run lint` | Passed. |
| `npm run build` | Passed, including TypeScript checks, a static home page, and the server API route. |
| Keyless browser flow at 375 × 812 | The sample opened without an API request. Generating an AI report showed the missing-key error, and the sample still opened afterward. |
| Mocked Responses API and browser flow at 1440 × 900 | The app sent the saved fixture with a strict schema. The labeled AI report rendered a recommendation, a fixture citation, five Unknown qualification fields, and a discovery question. The optional merchant URL stayed in the form. |
| Mocked failure cases | The app showed a clear error for an upstream rejection. The route rejected unknown finding and source IDs, missing and unrelated citations, and refused or incomplete responses. |
| Live Responses API | Passed in a user-verified run. A real OpenAI call generated “AI report · saved evidence” for Jeux Video Du Net, and unsupported fields stayed Unknown. |

**Next decision and result** Sprint 1C is verified and Sprint 1 is complete. `OPENAI_API_KEY` can be set in the server environment or the Git-ignored `.env.local` file. Sprint 2 is next. [Roadmap](ROADMAP.md)
