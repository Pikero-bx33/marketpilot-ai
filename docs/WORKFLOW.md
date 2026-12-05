# MarketPilot AI workflow log

## 2026-12-05 · Verified starter setup

The workspace started empty. The initial local commit, `a63d847` (`Initialize MarketPilot AI`), added a Next.js 16.5.0 starter with the App Router, TypeScript, Tailwind CSS 4.3.3, ESLint, and an npm lockfile. The [home page](../app/page.tsx) displays a single MarketPilot AI heading. [Package manifest](../package.json) · [npm lockfile](../package-lock.json)

| Check | Observed result |
| --- | --- |
| `next dev --webpack --hostname 127.0.0.1` | The dev server started, and `GET /` returned HTTP 200 with the MarketPilot AI heading. The server was stopped after verification. |
| `npm run lint` | ESLint exited successfully. |
| `npm run build` | The production build completed with webpack, passed TypeScript checks, and prerendered `/` as a static route. |
| `git check-ignore .env .env.local .env.production` | Git matched all three paths against the `.env*` rule in [`.gitignore`](../.gitignore). |

## Technical decisions

### webpack and Tailwind CSS

The initial Turbopack production build failed when its CSS worker tried to bind a local port. Both development and production scripts were switched to webpack so they use the same bundler. Tailwind CSS runs through `@tailwindcss/postcss`. The checks above passed with this configuration. [Package scripts](../package.json) · [PostCSS configuration](../postcss.config.mjs)

### ESLint

The generated starter used ESLint 10. npm reported peer dependency warnings because the import, React, and JSX accessibility plugins bundled by `eslint-config-next` declared compatibility through ESLint 9. The starter therefore uses ESLint `^9`, which resolved to 9.39.5 and passed `npm run lint`. npm flagged that release as unsupported during setup. A compatible upgrade path remains unverified. [Package manifest](../package.json) · [ESLint configuration](../eslint.config.mjs) · [npm lockfile](../package-lock.json)

## 2026-12-05 · Phase 01 merchant research screen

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
