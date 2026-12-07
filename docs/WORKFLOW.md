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

## Sprint 2A — One merchant report from live web research

**Goal** Use live web research to produce a report for a merchant outside the saved Jeux Video Du Net fixture.

**Decision** Add **Research live** beside the two saved-evidence actions and reuse their report layout. The [live route](../app/api/live-report/route.ts) sends the merchant name and optional store URL to `gpt-5-mini` using the server-side Responses API with required `web_search` and Zod Structured Outputs. A completed search with returned sources is required. Each factual finding links to a URL from those sources. Unverified fields display Unknown, and an ambiguous or unverified merchant match is shown before the deferred recommendation. [OpenAI web search documentation](https://developers.openai.com/api/docs/guides/tools-web-search)

**Tool and observation** Reinstalled dependencies from the lockfile after local reads stalled, then tested the production build.

| Check | Observed result |
| --- | --- |
| `npm run lint` | Passed. |
| `npm run build` | Passed, including TypeScript checks and both server API routes. |
| Live route with mocked tool responses | Rejected invalid input and responses with no completed search or no sources. Omitted findings with missing or unreturned citations and a mislabeled French registration identifier. Treated unsupported selling duration as Unknown and withheld company and qualification claims for an ambiguous match. |
| Saved modes | The keyless sample skipped the API, and the saved-evidence AI report passed against a mocked Responses API. |
| Live Made4home flow at 375 × 812 | On 6 December 2026, Chrome rendered **Live research** with the research date after a real OpenAI web search for Made4home with its [Leroy Merlin seller profile](https://www.leroymerlin.fr/vendeurs/made4home.html). The report showed clickable evidence and kept selling duration, current turnover, country-level transactions, integration capacity, and supplier interest Unknown. The page fit without horizontal overflow. |
| Manual citation check | The cited product page lists made4home as the seller and shipper of the Tectake sawhorse. The cited company record separately confirms MADE4HOME’s SIREN, 821 240 405. [Leroy Merlin product listing](https://www.leroymerlin.fr/produits/chevalet-de-sciage-en-acier-pliant-avec-une-capacite-de-charge-maximale-de-400-kg-tectake-88103079.html) · [Pappers company record](https://www.pappers.fr/entreprise/made4home-821240405) |

**Next decision and result** Stop for review. A real ambiguous or name-only search remains unverified. URL validation checks source provenance, and the manual review covered the two cited findings above.

### Sprint 2A catalogue qualification follow-up

**Goal** Correct the catalogue scope and apply the same qualification criterion to sample, saved-evidence AI, and live reports.

**Decision** Use the [shared dropshipping catalogue](../app/dropshipping-catalogue.ts) for all modes. It defines ten eligible categories, including garden and outdoor products, and accepts refurbished and second-hand products within eligible categories. **Met** requires a cited match and names each evidenced category. **Not met** requires evidence of a representative assortment with no overlap. **Unknown** covers insufficient evidence. The recommendation shows the remaining qualification gaps, including supplier interest and integration capacity when unresolved.

**Tool and observation** Ran lint, the production build, and the browser and route checks below.

| Check | Observed result |
| --- | --- |
| `npm run lint` and `npm run build` | Passed. |
| Live Made4home rerun on 6 December 2026 | Chrome showed **Met** at 375 × 812 for **Furniture and décor**, **Garden and outdoor products**, and **DIY and tools**, with clickable product citations. The report recommended discovery and listed the remaining unknowns. |
| Manual citation review | The awning page names made4home as seller. Made4home also answers product questions on the metal cabinet and garden chest pages. The garden chest was unavailable in the checked page, so it supports catalogue overlap while current stock remains unverified. [Awning](https://www.leroymerlin.fr/produits/tectake-store-a-pince-sans-percage-avec-manivelle-reglable-en-hauteur-200-x-180-cm-beige-90749048.html) · [Metal cabinet](https://www.leroymerlin.fr/produits/armoire-de-classement-en-metal-4-etageres-reglables-en-hauteur-noir-86756588.html) · [Garden chest](https://www.leroymerlin.fr/produits/coffre-de-jardin-en-aluminium-et-resine-tressee-volume-750-l-verins-a-gaz-revetement-amovible-nature-tectake-83983800.html) |
| Jeux Video Du Net | The keyless sample and mocked saved-evidence AI report both displayed **Met** for **Video games**, with links to saved console offers. |
| Insufficient evidence and verdict boundaries | A mocked merchant with a cited seller profile and insufficient assortment evidence displayed **Unknown** and **Gather more evidence first**. Unreturned citations also produced Unknown. A cited refurbished outdoor furniture offer produced Met, and a cited complete assortment outside the eligible categories produced Not met. |

**Next decision and result** Stop for review. The live rerun covered Made4home. The insufficient-evidence and clear non-overlap cases were verified with mocked responses.

## Sprint 3 — Save report and Saved reports

**Goal** Save live reports and reopen their original results from MongoDB.

**Decision** Save a validated [live report snapshot](../app/saved-report-store.ts) with its original research timestamp, citations, and Unknown fields. Saving the same snapshot again reuses its record. The Saved reports pages read MongoDB directly and render the original report with the existing layout. Storage uses the server-only `MONGODB_URI` from the environment and the `marketpilot_saved_reports` collection in the database selected by the URI. With no authentication, the pages and save endpoint are available only in local development. `npm run dev` binds to `127.0.0.1`. [MongoDB driver connection pooling](https://www.mongodb.com/docs/drivers/node/current/connect/connection-options/connection-pools/)

**Tool and observation** Reinstalled dependencies from the lockfile after local reads stalled. Ran the build checks and verified storage against the configured MongoDB from Chrome at 375 × 812 on 7 December 2026.

| Check | Observed result |
| --- | --- |
| Live Made4home save and list refresh | Generated one live report and saved it to MongoDB. After refreshing Saved reports, the report appeared once. Retrying the save returned the same record ID. |
| Saved report reopen and refresh | Restarted development with the OpenAI key unset. The reopened report and its hard refresh preserved the original research timestamp, recommendation, 22 citation links, and exact rendered Unknown fields. The browser issued only the initial live research request. |
| Save validation | Rejected an invalid timestamp, a non-web citation, and an inconsistent catalogue verdict with HTTP 400. A cross-origin save returned HTTP 403. |
| Production restriction and research modes | The production build kept all three research actions. Both Saved reports pages and the save endpoint returned HTTP 404. The keyless sample and mocked saved-evidence AI report passed. |
| `npm run lint` and `npm run build` | Passed. |

**Next decision and result** Stop for review. The verified Made4home report remains in development storage.

## Sprint 4A — Find a target market

**Goal** Compare up to three countries for one dropshipping category and recommend a starting market for merchant discovery when the evidence supports it.

**Decision** The [target market form](../app/target-markets/page.tsx) uses the shared catalogue. The [market research route](../app/api/market-research/route.ts) searches each country separately with Sprint 2’s [web search and citation validation](../app/web-research.ts). It separates recent, category-specific purchase evidence from directional interest and marketplace seller activity. The recency check accepts observation periods ending in the current calendar year or the previous three. Each country shows cited channels and barriers along with evidence gaps. A seller directory or an offer with a named seller can support merchant discovery. The presence of purchase evidence can break a tie in seller access. Partial searches and unresolved ties leave the recommendation open. [OpenAI web search documentation](https://developers.openai.com/api/docs/guides/tools-web-search)

**Tool and observation** Early live checks treated a market report as a seller directory, used a 2016 DIY statistic as current demand evidence, and confused a product brand with the seller. The revised route requires seller attribution supported by a page on the cited channel. Demand findings require dated source excerpts and checks for broader product scopes and modeled figures.

| Check | Observed result |
| --- | --- |
| `npm run lint` and `npm run build` | Passed. |
| Live Garden and outdoor products comparison on 7 December 2026 | Chrome completed research for France, Spain, and Italy at 375px and 1440px with no horizontal overflow. The run suggested France for the cited named seller offers and kept Italian demand Unknown. The run also exposed Spanish exports and retailer site visits as invalid demand signals, which the final filter now rejects. |
| Manual citation review | The cited GfK/NIQ release confirms €3.1 billion in French gardening sales for its audited 2023 scope. The cited seller selection page for the France recommendation could not be opened independently during this review. [GfK/NIQ figures](https://nielseniq.com/global/fr/news-center/2024/bricolage-jardinage-france-2023-ventes-circuits-produits-conso/) |
| Mocked weak and incomplete evidence | Generic listings and purchase intent left demand Unknown and produced **No clear first market**. The route rejected stale observations, a modeled estimate, a broader DIY total, exports, retailer site visits, and unreturned citations. Cited merchant attribution supported a priority. Tie handling, partial results, search failure, and the one-to-three-country input limits passed. |
| Sprint 2 regression | Mocked merchant research still requires completed web search sources, filters unsupported citations, and defers qualification for an ambiguous merchant match. |

**Next decision and result** Stop for review. The live comparison and French sales citation were checked. The final exports and site-traffic exclusions were checked with mocked responses.
