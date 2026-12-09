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

## Sprint 4B — Find prospects

**Goal** Find up to five evidence-backed merchants for a selected market and catalogue category, then hand the choice to the existing merchant research form.

**Decision** Each country in the comparison can start a [prospect search](../app/api/prospects/route.ts). The server uses the shared web research and citation validation, checks the public store or seller profile, and requires support for both the assortment and service in the selected country. A normalized name and profile URL remove duplicate candidates. **Research merchant** passes the public merchant name and URL to the existing form. The user submits the form when ready.

**Tool and observation** Early live searches yielded an empty list or mislabeled a marketplace product page as a store. The final search requires cited seller attribution and filters out product pages before presenting prospects.

| Check | Observed result |
| --- | --- |
| `npm run lint` and `npm run build` | Passed. |
| Live France and Garden and outdoor products | Chrome returned one qualifying merchant, Leroy Merlin, at 375px and 1440px. **Research merchant** prefilled its name and storefront URL. Refresh kept both fields, and the browser made no merchant research request. |
| Manual citation check | The French garden furniture storefront lists tables and chairs sold by Leroy Merlin with delivery or store availability. [Leroy Merlin storefront](https://www.leroymerlin.fr/produits/bonnes-affaires/retour-au-jardin/tous-les-produits/notre-selection-salon-et-mobilier-de-jardin/) |
| Mocked prospect search and handoff | Verified the five-result limit, normalized name and URL deduplication, rejection of unreturned citations, product pages and mismatched sellers, fewer or zero prospects with weak evidence, and errors for invalid input or a missing completed search. |
| Merchant research regression | The existing mocked live research checks passed, including citation filtering and ambiguous-match handling. |
| Market comparison hydration | Reproduced a country-label mismatch on direct load because Node and Chrome used different country-name data. The page now passes the server's ordered country options to the client. Direct loads, hard reloads, country selection, and the merchant handoff passed in Chrome against development and a clean production build, including a simulated browser with different labels and ordering. The workspace build hit duplicate folders in `node_modules/@types`. Lint and build passed in the clean copy. |

**Next decision and result** Stop for review. The live test covered France and Garden and outdoor products. The five-result limit and zero-result behavior were checked with mocked responses.

### Sprint 4B follow-up — Specialist shops and marketplace sellers

**Decision** Run separate searches for specialist online shops and named third-party marketplace sellers with the existing `gpt-5-mini` model. Marketplace operators are sales channels for this shortlist. The route alternates candidates from the two searches and keeps up to five distinct merchants with cited seller, category and country-service evidence. It logs the candidates returned by each search, the shortlist, rejected entries and their reasons, and qualifying merchants beyond the five-result limit.

**Review benchmarks** Jeux Video Du Net's Pixmania seller profile shows console listings and describes delivery in France. Trader Games' own shop describes its video game range and metropolitan France delivery. These names and URLs were used to review the results and were excluded from the model input and shortlist logic. [Jeux Video Du Net seller profile](https://www.pixmania.com/fr/fr/marchand/jeux-video-du-net.html) · [Trader Games shop and delivery information](https://www.tradergames.fr/fr/nous-contacter)

**Tool and observation** The 7 December 2026 live France and Video games rerun returned eight candidate entries with `gpt-5-mini`, five from the specialist search and three from the marketplace search. The route initially returned Right Price Games and Gamecash. Manual review confirmed Right Price Games' online gaming catalogue and delivery in France. Gamecash's cited URL recruits franchisees, so the profile filter now excludes franchise recruitment pages. The reviewed shortlist contains one merchant. [Right Price Games storefront](https://rightpricegames.fr/) · [Gamecash franchise page](https://franchise.gamecash.eu/fr/)

| Rejection in the reviewed live shortlist | Candidate entries |
| --- | --- |
| Cited public storefront was absent from returned web sources | Micromania-Zing, Easy Cash, Cash Converters |
| Candidate link was a product listing or another page without a merchant profile | Just For Games, Jeux Video Du Net |
| Link belonged to the marketplace operator and did not establish a named seller profile | MICROMANIA from the marketplace search |
| Link was a franchise recruitment page | Gamecash |

Trader Games did not surface in the rerun. Jeux Video Du Net surfaced with an unsuitable link. Its independently reviewed Pixmania profile did not enter the shortlist as a substitute.

| Check | Observed result |
| --- | --- |
| Earlier live calibration | The first run proposed ten entries and shortlisted zero. Five were operator entries, two lacked a cited profile, two had unmatched profile names, and one lacked verified seller attribution. A higher-reasoning trial did not complete either search. The rerun used the existing low-reasoning setting. |
| `npm run lint` and `npm run build` | Passed in a clean dependency copy. |
| Mocked browser and route checks | Verified both search paths, a legitimate named marketplace seller, rejection of operators, comparison profiles, documents and the Gamecash franchise URL, the five-result cap, and fewer results with weak evidence. |

**Next decision and result** Stop for review. The live rerun and manual citation review were followed by a mocked regression check for the final franchise-page exclusion.

### Sprint 4 closeout — EU scope, research model, and navigation

**Goal** Finish the target-market and prospect workflow for EU markets and make its entry points easy to find on desktop and mobile.

**Decision** Limit the country picker and server validation to the 27 EU member states. Keep the comparison limit at three distinct countries and remove the visible “Countries (up to 3)” heading. Give **Research a merchant**, **Find a target market**, and **Saved reports** distinct button styles, with a compact menu on narrow screens. Saved reports remains local to development. Use the same server-side `OPENAI_RESEARCH_MODEL` override for live merchant research, market comparison, prospect discovery, and AI reports from saved evidence. The fallback is `gpt-6-luna` when the setting is unset or blank. [EU member states](https://european-union.europa.eu/principles-countries-history/facts-and-figures-european-union_en)

| Check | Observed result |
| --- | --- |
| Country picker and API validation | At 375px, all three pickers offered the 27 EU member states and prevented duplicate selections. Market comparison and prospect discovery both returned HTTP 400 for non-EU countries. |
| Navigation | Chrome verified the order of the three links, distinct desktop hover colors, and active states. The mobile menu supported touch and keyboard use, returned focus after Escape, and closed after navigation. There was no horizontal overflow at 320px or 375px. |
| Model configuration | Mocked API requests verified the fallback and override for the shared web research and saved-evidence request paths. Live API acceptance of `gpt-6-luna` remains unverified. The live Sprint 4 results above used `gpt-5-mini`. |
| `npm run lint` and `npm run build` | Passed after the model, country picker, and navigation changes. |

**Next decision and result** Sprint 4 is complete. Sprint 5 is next and will focus on finding decision-makers and drafting outreach for human review. [Roadmap](ROADMAP.md)

## Sprint 5A — Find relevant contacts

**Goal** Find up to three relevant people at a merchant with a verified identity and give the user evidence to review.

**Decision** Add **Find relevant contacts** to matched live reports, reopened matched reports, and the verified Jeux Video Du Net fixture. The [contact research route](../app/api/contact-research/route.ts) uses the shared server-side web research and citation validation to reconfirm the merchant and look for relevant people. A separate public search corroborates each proposed current role and employer before display. The route ranks distinct candidates by relevance and evidence quality, using **Potential decision-maker** for a plausible decision remit and **Possible gateway** for someone who could route the inquiry. A gateway can appear on its own. Work email and phone require a returned source that explicitly publishes the detail for the named person. With no verified person, the report suggests a purchasing or category management contact. Research starts only on user action. LinkedIn integration is a later extension. [Roadmap](ROADMAP.md)

**Tool and observation** A live Decathlon report with `gpt-6-luna` left identity unverified, so the contact action stayed hidden. A rerun with `gpt-5-mini` verified the merchant and showed the suggested-role fallback after contact research. Early Jeux Video Du Net runs exposed a registered trade name appended to the employer and a compound title that went beyond the cited excerpt. Manual review of a later live shortlist found JVO’s current president, one former executive, and a name from a neighboring company entry in a historical filing. This led to the separate current-employment check. [Current and former JVO officers](https://www.pappers.fr/entreprise/jvo-795240027)

| Check | Observed result |
| --- | --- |
| Live Jeux Video Du Net contact research | `gpt-5-mini` surfaced David Morfu as president of JVO, a role confirmed independently in the current officers section. The separate verification search also identified the former executive as former. The final live run returned the suggested-role fallback because its merchant citation was a URL variant absent from the returned tool sources. A live named result through the final validation remains unverified. [JVO officers](https://www.pappers.fr/entreprise/jvo-795240027) |
| Mocked browser and route checks | At 375px, a category coordinator appeared alone as a **Possible gateway**, with cited employer and role and a separately cited work email. The checks covered former and wrong-employer candidates, the company switchboard, the ambiguous-report gate, missing identity evidence, unreturned citations, evidence from both searches, the no-person fallback, ranking, deduplication, and the three-person cap. |
| `npm run lint` and `npm run build` | Passed in a clean dependency copy. |

**Next decision and result** Stop for review before committing. A named result passing every check in a live browser session and live verification of person-specific work contact details remain open.

### Sprint 5A follow-up — Separate identity and employment evidence

**Goal** Remove the redundant merchant-identity citation check while preserving verification of a person's current role and employer.

**Observation** In the earlier JVO run, the initial contact discovery response (`merchant_contacts`) proposed a slugged Annuaire des Entreprises URL for `merchantMatch`. That exact URL was absent from the discovery tool's returned sources. The same discovery search did return David Morfu's Société.com manager profile as an employment lead. The route rejected the identity finding and returned the fallback before the separate employment verification search ran. The verified sample report already carried the registry URL keyed by JVO's SIREN. [Rejected registry URL](https://annuaire-entreprises.data.gouv.fr/entreprise/jvo-jeuxvideodunet-jvo-795240027) · [Returned employment lead](https://www.societe.com/manager/David.MORFU.0rzbgGnOtPt.html) · [Registry URL in the report](https://annuaire-entreprises.data.gouv.fr/entreprise/795240027)

**Decision** Use the identity evidence in the completed merchant report to scope contact research. The route still requires a public URL returned by contact discovery or employment verification to support the person's current role at that employer. A report citation alone cannot establish employment. Missing or conflicting role evidence keeps the suggested-role fallback.

| Check | Observed result |
| --- | --- |
| Live JVO rerun from the verified sample report | With `gpt-5-mini`, Chrome at 375px displayed one named contact, **David Morfu**, **Président · JVO**, as a **Potential decision-maker**. The Société.com citation opened directly from the report. Its *Dirigeants de JVO* section lists him as president. Chrome also opened the Pappers link, but its source text was unavailable in that browser run. [Société.com officers](https://www.societe.com/societe/jvo-795240027.html) · [Pappers officers](https://www.pappers.fr/entreprise/jvo-795240027) |
| Mocked browser and route checks | A matched merchant with a registry citation absent from both contact searches still displayed a coordinator supported by contact sources. A role cited only to that same registry URL triggered **No person could be verified**, during both discovery and employment verification. The tests also preserved the fallback for mismatched employers and the gate for ambiguous merchant reports. |
| `npm run lint` and `npm run build` | Passed in a clean dependency copy. |

**Next decision and result** A named JVO contact and one openable role citation are verified in the live flow. Stop for review before committing.

## Sprint 5B — Draft outreach for human review

**Goal** Prepare an editable email and short LinkedIn message for a selected, verified contact on a merchant report.

**Decision** [Draft outreach](../app/outreach-draft.tsx) fills an email subject, email body, and LinkedIn message locally using templates. Each draft uses one cited catalogue or report finding. When the report offers no suitable finding, the draft uses the cited role and employer. For a potential decision-maker, the next step is a short discovery call. For a possible gateway, the draft asks who evaluates dropshipping suppliers. Each field can be edited and copied separately. Edits stay in the current report view, and the user sends through their own channel.

| Check | Observed result |
| --- | --- |
| Decision-maker and gateway drafts | With mocked verified contacts on the Jeux Video Du Net sample, both editors used the cited gaming evidence and addressed the selected person. The decision-maker drafts proposed a discovery call, and the gateway drafts asked for the relevant contact. A mocked live report with no supported assortment finding used the verified role and employer instead. |
| Editing, clipboard, and layout | Chrome checked 375px and 1440px with no horizontal overflow. All three copy buttons copied the edited field values. Closing and reopening kept edits, each contact had its own draft, and blocked clipboard access showed manual-copy instructions. Drafting and copying issued no send or generation requests. |
| `npm run lint` and `npm run build` | Passed in a clean dependency copy. |

**Next decision and result** Stop for review before committing.

### Sprint 5B follow-up — Cold email and LinkedIn copy

**Decision** Keep the local templates and editing and copying flow. Open both drafts with one cited observation and propose a small test tied to the merchant's assortment. Email pairs outsourced inventory with a relevant approved benefit. LinkedIn keeps the stock-upfront benefit and one ask. The [current offer configuration](../app/outreach-copy.ts) leaves the historical product and country counts unset. A sender can optionally insert a validated Calendly event URL in decision-maker drafts.

**Checks** Compared the old and revised output using the same evidence and fictional contacts. Chrome at 375px verified the displayed drafts, editing and clipboard copies, plus Calendly validation and replacement without losing edits. The word counts below include greetings and email sign-offs. Separate checks confirmed that configured offer figures appear only for the corresponding benefit. `npm run lint` and `npm run build` passed in a clean dependency copy.

#### Made4home decision-maker

The first line uses the previously checked awning listing. [Leroy Merlin awning listing](https://www.leroymerlin.fr/produits/tectake-store-a-pince-sans-percage-avec-une-capacite-de-charge-maximale-de-400-kg-tectake-88103079.html)

**Before**

Email subject — A conversation about dropshipping at Made4home?

> Hi Alex Martin,
>
> A Tectake awning on Leroy Merlin names Made4home as the seller.
>
> I’m exploring a dropshipping offer for garden and outdoor products. Would you be open to a short discovery call to see if the offer could fit your assortment?
>
> Best,
> [Your name]

LinkedIn DM

> Hi Alex Martin, I saw garden and outdoor products in Made4home’s assortment. I’m exploring a dropshipping offer for garden and outdoor products. Would you be open to a short discovery call to see if the offer could fit your assortment?

**After**

Email subject — A small garden furniture trial for Made4home

Email body (91 words)

> Hi Alex Martin,
>
> I noticed that a Tectake awning on Leroy Merlin names Made4home as the seller.
>
> One option would be to test a small range of complementary garden furniture alongside your existing assortment. We could hold the stock and ship orders directly to customers, so you could try the range without buying inventory upfront.
>
> A few listings would be enough to see how the products sit alongside the rest of your range before deciding whether to expand.
>
> Do you think this idea is worth a short discussion?
>
> Best,
> [Your name]

LinkedIn DM (40 words)

> Hi Alex Martin, I noticed that a Tectake awning on Leroy Merlin names Made4home as the seller. One idea would be to test complementary garden furniture without buying stock upfront. Do you think this idea is worth a short discussion?

#### Jeux Video Du Net gateway

The opening uses the saved console-offer evidence. [Cdiscount console listing](https://www.cdiscount.com/jeux-pc-video-console/ps5/sony-ps5-digital-slim-chassis/f-1035001-aaclb13989.html)

**Before**

Email subject — Who handles dropshipping at Jeux Video Du Net?

> Hi Camille Durand,
>
> Saved console offers, including PlayStation and Nintendo Switch listings, identify Jeux Video Du Net as the seller.
>
> I’m exploring a dropshipping offer for video games. Could you point me to the person who evaluates dropshipping suppliers?
>
> Best,
> [Your name]

LinkedIn DM

> Hi Camille Durand, I saw video games in Jeux Video Du Net’s assortment. I’m exploring a dropshipping offer for video games. Could you point me to the person who evaluates dropshipping suppliers?

**After**

Email subject — A small gaming accessories trial for Jeux Video Du Net

Email body (98 words)

> Hi Camille Durand,
>
> I noticed that console offers, including PlayStation and Nintendo Switch listings, identify Jeux Video Du Net as the seller.
>
> One option would be to test a small range of complementary gaming accessories alongside your existing assortment. We could hold the stock and give you a wider catalogue to choose from, so you could try the range without buying inventory upfront.
>
> A few listings would be enough to see how the products sit alongside the rest of your range before deciding whether to expand.
>
> Who handles assortment or supplier partnerships on your team?
>
> Best,
> [Your name]

LinkedIn DM (44 words)

> Hi Camille Durand, I noticed that console offers, including PlayStation and Nintendo Switch listings, identify Jeux Video Du Net as the seller. One idea would be to test complementary gaming accessories without buying stock upfront. Who handles assortment or supplier partnerships on your team?

**Next decision and result** Stop for review before committing.

### Sprint 5B follow-up — Make the offer concrete

**Decision** Use the historical outreach example to show how the supplier's work supports a merchant-specific trial. The garden draft ties outdoor tables or seating to the awning listing and explains stock and customer delivery. The console draft suggests chargers or carry cases and explains how the merchant could choose products from the catalogue while the supplier manages inventory. The same practical benefits now appear in LinkedIn DMs. The offer configuration continues to control any figures.

**Checks** Compared the revised drafts with the preceding examples using the same evidence and fictional contacts. Chrome at 375px verified the displayed drafts, editing, copy actions, and optional sender-supplied Calendly link. Offer counts appeared only when supplied in the test configuration. `npm run lint` and `npm run build` passed in a clean dependency copy.

#### Made4home decision-maker

The earlier draft proposed garden furniture generally. The updated draft shows how tables or seating could complement the cited awning and who would handle inventory and delivery. [Leroy Merlin awning listing](https://www.leroymerlin.fr/produits/tectake-store-a-pince-sans-percage-avec-une-capacite-de-charge-maximale-de-400-kg-tectake-88103079.html)

Email subject — Garden furniture alongside Made4home’s awning listing

Email body (84 words)

> Hi Alex Martin,
>
> I saw Made4home listed as the seller of a Tectake awning on Leroy Merlin.
>
> A few outdoor tables or seating sets could go alongside the awning for shoppers looking to furnish the space underneath.
>
> With dropshipping, we’d hold the inventory and ship orders directly to customers. You could see which pieces draw orders before deciding whether to expand the selection, without paying for stock upfront or arranging delivery yourself.
>
> Would a short conversation about testing this be worthwhile?
>
> Best,
> [Your name]

LinkedIn DM (56 words)

> Hi Alex Martin, I saw Made4home listed as the seller of a Tectake awning on Leroy Merlin. A few outdoor tables or seats could go alongside the awning. With dropshipping, we’d hold the stock and ship orders directly to customers, so there’s no stock to buy upfront. Would a short conversation about testing this be worthwhile?

#### Jeux Video Du Net gateway

The earlier draft proposed gaming accessories generally. The updated draft suggests chargers or carry cases for console shoppers and explains the catalogue and inventory arrangement. [Cdiscount console listing](https://www.cdiscount.com/jeux-pc-video-console/ps5/sony-ps5-digital-slim-chassis/f-1035001-aaclb13989.html)

Email subject — Accessories for Jeux Video Du Net’s console listings

Email body (93 words)

> Hi Camille Durand,
>
> I came across PlayStation and Nintendo Switch listings naming Jeux Video Du Net as the seller.
>
> One idea would be to add a few controller chargers or carry cases alongside those console listings. That would give shoppers a way to pick up accessories when choosing a console.
>
> You could choose a small range from our catalogue for a dropshipping trial. We’d manage the inventory, so you could see what customers buy without placing a stock order upfront.
>
> Who looks after assortment or supplier partnerships on your team?
>
> Best,
> [Your name]

LinkedIn DM (55 words)

> Hi Camille Durand, I came across PlayStation and Nintendo Switch listings naming Jeux Video Du Net as the seller. A few chargers or carry cases could complement those listings. With dropshipping, you could pick a few products from our catalogue while we hold the stock. Who looks after assortment or supplier partnerships on your team?

**Next decision and result** Stop for review before committing.

### Sprint 5B follow-up — Use the supplied script

**Decision** Use the supplied script as the editable email, with its headline as the subject. Use a shorter version of the same script for LinkedIn. Substitute the contact's first name and the report's catalogue category. If the category is unknown, leave `[category]` for the sender to fill. The script's product and delivery figures are included as supplied. A Calendly URL is inserted only when the sender supplies one.

**Checks** Chrome at 375px verified the script, first-name and category substitutions, the shorter LinkedIn draft, editing, copy actions, and optional Calendly insertion. A separate check covered the missing-category placeholder. `npm run lint` and `npm run build` passed in a clean dependency copy.

## Sprint 6A — Full journey test

**Goal** On 8 December 2026, exercise the Video games funnel from a France, Spain, and Italy comparison through to an edited and copied draft. Check 375px and desktop, test weak evidence, and save and reopen one report through development MongoDB.

**Decision** Test the current product at commit `1b7789f`. Start with the configured `gpt-6-luna` model, select France manually if the comparison has no clear recommendation, and retry with a test-process model override if discovery blocks the remaining steps. Keep model settings and app code unchanged.

| Check | Observed result |
| --- | --- |
| Live comparison at 375px | `gpt-6-luna` completed searches for France, Spain, and Italy. Each displayed purchase evidence. The report made no recommendation because its channel evidence did not establish a seller directory or an identifiable merchant offer. France was selected manually. |
| Manual demand citation review | The French result displayed €788.9M in 2025 console hardware sales. The cited SELL report shows €795M in its console section. The Italian report's €398M in console hardware and €152M in accessories agree with the cited IIDEA summary. [SELL, p. 18–19](https://www.sell.fr/sites/default/files/essentiel-jeu-video/ejv_avril_2026_final__0.pdf#page=10) · [IIDEA, PDF p. 6](https://iideassociation.com/wp-content/uploads/2026/05/IIDEA_Essential-Facts-About-Video-Games-in-Italy-in-2025.pdf#page=6) |
| Configured-model prospect discovery | France returned zero of nine candidates. Five lacked seller attribution, three had a name or profile mismatch, and one lacked a profile URL in the returned sources. The shortlist supplied no merchant to hand off. |
| Live retry with `gpt-5-mini` at 375px | The same three-country comparison recommended France. The specialist search shortlisted **X-Arcade** from five candidates. The marketplace search did not complete. The handoff prefilled **X-Arcade** and `https://x-arcade.fr/`, kept both values on refresh, and waited for explicit submission. |
| X-Arcade qualification and contact | The report showed **Matched** and **Met** for Video games, with six distinct citation URLs and six visible Unknown fields. Its cited category page lists reconditioned retro consoles and states that X-Arcade ships within France. Independent company registration remained Unknown. Contact research received the same merchant name and identity evidence, returned no verified person, and suggested a purchasing or category management contact. [X-Arcade retro catalogue](https://x-arcade.fr/retrogaming/) |
| Known JVO outreach | A separate live contact search from the JVO sample produced David Morfu, Président at JVO. The editor used `David` and `video games`. Edited email and LinkedIn text both reached the clipboard. At 375px, the pages exercised in this run fit without horizontal overflow or browser exceptions. [JVO company officers](https://www.pappers.fr/entreprise/jvo-795240027) |
| MongoDB save and reopen | Saved the live X-Arcade report once. Reopened it from Saved reports and refreshed. The original timestamp, six distinct citation URLs, and six Unknown fields matched. Reopening issued no research POST. That development record remains saved. |
| Desktop at 1440px | Replayed the recorded comparison, X-Arcade shortlist, merchant report, no-contact result, and live JVO contact response in Chrome. Verified merchant and URL prefill, contact name and category in both copied drafts, and reopening the same real MongoDB report. There was no horizontal overflow or browser exception. Browser Back from the merchant page lost both the comparison and shortlist. |
| Missing evidence | A mocked server-side comparison supplied weak or unusable evidence. At 375px, all three countries showed **Unknown** for demand and the report showed **No clear first market**. The checks also rejected unreturned citations. |
| Lint and build | Workspace lint passed. Workspace build hit eight duplicate folders in `node_modules/@types`. Lint and production build both passed with matching app and build configuration files in the clean dependency copy. |

**Still unverified** One uninterrupted live path from the France shortlist to a verified contact and draft. The configured model returned an empty shortlist. The test override reached X-Arcade and returned the contact fallback. The successful JVO draft came from the separate sample path. The market review covered the French and Italian figures noted above.

**Sprint 6B priorities**

1. Validate the amount, unit, period, and category against the cited source passage before showing a demand figure. Suppress unsupported figures and cover the French SELL result with a regression check.
2. Improve the France Video games shortlist and contact yield while retaining evidence checks. Make the empty result or incomplete search actionable by showing a retry or the evidence needed to continue.
3. Keep the comparison and shortlist available when returning from merchant research, so the user can review another candidate without repeating the searches.

**Next decision and result** Stop for review. Sprint 6A changed only this workflow log.

## Sprint 6B.1 — Verify numeric market claims

**Goal** Use numeric market claims only when their cited evidence supports the amount, unit, observation period, geography, and metric.

**Decision** Read HTML, text, or PDF content from sources returned by web search. Match the exact numeric value and unit in the retrieved text and check the observation year before submitting the passage for a separate context review. That review checks the figure's geography, period, metric, and product scope using the retrieved text. Accepted PDF citations link to the page that supports the figure. Withheld claims cannot set purchase evidence or break a market-recommendation tie. If no purchase claim passes, the report shows **Unknown** for purchase evidence and keeps the separate cited channel findings.

| Check | Observed result |
| --- | --- |
| Offline regression | `npm run test:market-demand` passed all four checks. The [SELL fixture](../tests/fixtures/sell-market-demand.json) admits the reported value and rejects the mismatched value against the same passage. The tests also cover the matching PDF page, wrong currency, wrong year, and a count placed next to a year. |
| Live SELL source and reviewer | The source reader downloaded the cited publisher PDF and located the console-hardware figure on PDF page 10. The final targeted `gpt-6-luna` review accepted the supported claim on all fields and returned a page 10 citation. The mismatched figure had no eligible passage. An earlier review withheld the supported claim when the extracted excerpt lacked the local heading. The final reviewer receives that heading along with the surrounding rows. [SELL, PDF p. 10](https://www.sell.fr/sites/default/files/essentiel-jeu-video/ejv_avril_2026_final__0.pdf#page=10) |
| Lint and build | Passed in the clean dependency copy. |

**Next decision and result** Stop for review. The live check covered the cited SELL case. A fresh three-country browser comparison remains to be run. Sources with unavailable or unreadable text can leave numeric evidence Unknown.

## Sprint 6B.2 — Restore market research after opening a merchant

**Goal** Preserve the comparison and shortlist when returning from a merchant handoff.

**Decision** Keep each completed comparison or shortlist with its submitted category and countries in [tab-local session storage](../app/target-markets/market-search-session.ts). Store the snapshot ID in the market history entry and merchant handoff. Browser Back and **Back to market results** restore the same snapshot. Editing the criteria keeps the old results associated with their original inputs and prompts the user to run a new search. A comparison response must match the submitted category and countries before it can replace the result.

| Check | Observed result |
| --- | --- |
| Browser Back at 375px and 1440px | With mocked research responses in the production build, opening a merchant from the France shortlist and pressing Back restored the Video games comparison for France, Spain, and Italy, the original timestamp and citations, the selected France market, and its shortlist. Restoration and refresh sent zero research API requests. |
| App return | **Back to market results** restored the same results from both the prefilled merchant form and the completed merchant report at both widths. |
| Editing and separate searches | Verified the original form selections on edit. Changing criteria displayed the new-search prompt and hid the old shortlist. A mismatched response was rejected. An explicit search with the new criteria produced independent results, and the original snapshot could still be reopened. |
| Lint and build | Passed in the clean dependency copy. |

**Next decision and result** Stop for review before committing. Restoration is local to the browser tab and was tested without live API calls.

## Sprint 6B.3 follow-up — France video-game prospect attribution

**Goal** Improve the France + Video games shortlist with the configured model while preserving public seller, product, France service, and citation checks.

**Observation** Both searches completed with `gpt-6-luna`. The baseline found eight candidates, four specialist shops and four named marketplace sellers. All eight hit the seller-identity check even though the submitted citation URLs were present in the search responses. The model added sentences after `Seller:` and the validator treated the whole sentence as the name. Three of those eight excerpts also lacked the seller's name and would still fail without a stronger excerpt.

**Decision** Give the seller name its own structured field and continue requiring it to match the verified profile name, a quote naming the seller, and a URL returned by search. Reject and log the first unmet requirement per candidate, distinguishing seller identity, category fit, France service, and citation mismatch. Log marketplace-only candidates and duplicates separately.

| Live run | Specialist candidates | Marketplace candidates | Shortlisted | Seller identity | Category fit | France service | Citation mismatch |
| --- | ---: | ---: | --- | ---: | ---: | ---: | ---: |
| Baseline | 4 | 4 | 0 | 8 | 0 | 0 | 0 |
| Structured seller name | 3 | 1 | 3 | 1 | 0 | 0 | 0 |

The rerun shortlisted **Thome Media**, **HelloRetro**, and **X-Arcade**. **Pixel 404** was rejected because the cited category-page heading did not identify the merchant. Fnac's Switch Lite page names Thome Media under other offers, and the seller profile lists France as a delivery zone. [Fnac Switch Lite offer](https://www.fnac.com/Console-portable-Nintendo-Switch-Lite-Gris/a13566306/w-4?oref=bfa78e67-704e-1b73-cafc-52789db7db98) · [Thome Media seller profile](https://www.fnac.com/Thome-Media/srefE740DA46-C7A3-5BB4-1345-DA5EDBE4F769)

| Check | Observed result |
| --- | --- |
| Mocked route and browser regression | Accepted merchant names with matching cited excerpts in both search lanes. Rejected missing seller names in excerpts, missing category evidence, missing France service evidence, and citations absent from the returned sources. Also verified operator exclusion, deduplication, the five-result cap, empty results, and prefill without auto-submission. |
| Live Thome Media handoff | Chrome replayed the recorded shortlist to prefill the exact merchant name and Fnac profile URL, then submitted live merchant and contact research with `gpt-6-luna`. The merchant report matched **THOME MEDIA** and returned **Met** for Video games, electronics, and toys. Contact research returned no verified person and displayed the purchasing or category management contact fallback. The Switch Lite offer and France service were independently checked above. The separate Wii listing cited by the merchant report could not be opened during this check. |
| JVO named-contact draft | The separate live JVO contact request also returned the role fallback. Replaying the verified Sprint 6A JVO contact response let Chrome generate the email and LinkedIn drafts addressed to **David** with the **video games** category. The populated contact remained tied to JVO. [JVO company officers](https://www.pappers.fr/entreprise/jvo-795240027) |
| Lint and build | Passed in the clean dependency copy. |

**Next decision and result** Stop for review before committing. A draft generated from a newly verified live contact remains unverified in this run.

## Sprint 6B.4 — Try the demo

**Goal** Let visitors walk through market comparison, prospect discovery, merchant qualification, contact selection, and outreach without setting up credentials or a database.

**Decision** Link to a static `/demo` route from the navigation and merchant form. Use France and Video games for the market step and reuse the saved Jeux Video Du Net merchant evidence for the shortlist and report. The saved listings show seller activity, so purchase demand stays **Unknown**. The walkthrough labels Camille Demo as a fictional JVO contact and reuses the editable outreach fields and copy buttons.

| Check | Observed result |
| --- | --- |
| Chromium at 375px and 1440px | Completed all five steps from the **Try the demo** entry points. Verified the JVO identity and saved citation links, the fictional contact label, back navigation within the walkthrough, and restart. Both widths fit without horizontal overflow or browser errors. |
| Outreach | Edited and copied the email subject, email body, and LinkedIn message. Clipboard contents matched the edits at both widths. |
| No credentials or database | Ran the production build with no OpenAI API key or MongoDB URI. The browser recorded zero API or external requests while completing the walkthrough. |
| Existing merchant handoff | With mocked research responses at both widths, browser Back and the app return action restored the original comparison and shortlist without another research request. |
| Lint and build | Passed in the clean dependency copy. The build prerendered `/demo`. |

**Next decision and result** Ready for review. The walkthrough uses saved data throughout. Live research and persistence are outside this check.

## Sprint 6C — Portfolio documentation

**Goal** Make the project easy to run locally and explain how evidence informs each step from market selection to an editable outreach draft.

**Decision** Document local setup and **Try the demo** in the [README](../README.md). Add the business case, the two-minute walkthrough, and the handling of **Unknown** findings to the [portfolio case study](PORTFOLIO.md). Use the verified Sprint 6 results to distinguish the repeatable France and Jeux Video Du Net demo with its fictional contact from the live research and MongoDB checks. Mark Sprint 5 complete and Sprint 6 ready for review in the [roadmap](ROADMAP.md).

**Checks** Verified internal links and heading anchors, checked the walkthrough labels against the app, and confirmed that Git ignores `.env.local`. `git diff --check` passed. This documentation pass used the existing browser, lint, build, and live results recorded above.

**Next decision and result** Stop for review before committing. A single uninterrupted live run from market comparison through a newly verified contact to a draft remains unverified.

## Pre-release — Demo entry, French registry gaps, and Home navigation

**Goal** Keep **Try the demo** as the public entry, simplify local merchant research, fill verifiable French registry gaps, and make the header link return to the merchant form.

**Observation** Instrumented two runs on the unchanged route to compare returned sources, parsed fields, and validated output.

| Field | Baseline diagnosis |
| --- | --- |
| Jeux Video Du Net creation date | **Missed in search.** Both runs matched the seller to JVO and returned its SIREN, but the searches did not retrieve the company register record. The model returned a null creation date before validation. |
| Cdiscount creation date | **Omitted in the first run.** Search returned the company profile with the 1 August 1999 creation date, but the parsed field was null. The retry proposed the brand's 1998 launch year. The report's match validation rejected the submitted Cdiscount homepage as an identity citation because search had not returned it, so the proposed date never reached the report. [Returned company profile](https://www.pappers.fr/entreprise/cdiscount-424059822) |
| Cdiscount turnover | **Omitted in the first run.** The same returned company profile lists FY 2024 turnover, but the model returned null. The retry still returned null and did not retrieve that profile. Neither run sent a turnover value to field-level validation. [Returned company profile](https://www.pappers.fr/entreprise/cdiscount-424059822#finances) |

**Decision** Keep the exact-source identity gate and ask the model to cite the strongest evidence for the merchant match. Use a matched merchant's cited legal name and registration number for a targeted lookup in France's public company-search API. Accept the lookup only when the returned SIREN and legal name match. Fill missing creation dates from the legal-unit record and missing turnover from the latest fiscal year with a published amount in that response. The report links directly to the returned record. A missing, conflicting, or unavailable result leaves the field **Unknown**. [Official API documentation](https://www.data.gouv.fr/dataservices/api-recherche-dentreprises)

| Check | Observed result |
| --- | --- |
| Live JVO and Cdiscount rerun | Both merchants matched. JVO (795240027) showed **15 October 2013** and turnover stayed **Unknown**. Cdiscount SA (424059822) showed **1 August 1999** and the targeted API lookup supplied **€1,234,529,311 · FY 2024**. Both creation dates were already supplied by cited search results in this rerun. [JVO register](https://annuaire-entreprises.data.gouv.fr/entreprise/795240027) · [Cdiscount register](https://annuaire-entreprises.data.gouv.fr/entreprise/cdiscount-cdiscount-cdiscount-com-cdiscount-pro-3w-regie-c-le-marche-c-les-deals-oceanic-continen-424059822) · [Cdiscount company API result](https://recherche-entreprises.api.gouv.fr/search?q=424059822) · [Cdiscount filed FY 2024 accounts](https://www.pappers.fr/entreprise/cdiscount-424059822/comptes/CDISCOUNT%20-%20Comptes%20sociaux%202024%2011-07-2025.pdf#page=27) |
| Missing-field replay and fallbacks | Replayed both matched identities with creation and turnover missing. The live company API supplied both dates and only Cdiscount's turnover. Checks also kept gaps Unknown for a wrong legal name, an ambiguous merchant, a SIRET without a SIREN, conflicting identifiers, and an unavailable registry. |
| Chromium at 375px and 1440px | The single **MarketPilot AI home** link returned from Find a target market by keyboard and from an in-place merchant report by click. The report used a replayed response to check the fiscal-year citation. The home form kept **Research live** as its only submit action. The separate keyless demo still completed all five steps with zero API or external requests. |
| Lint and build | Passed with matching app files in the clean dependency copy. |

**Next decision and result** Ready for review before deployment.

## Pre-release — Saved demo reports in production

**Goal** Let visitors save and reopen the merchant report from **Try the demo** in a production build, with no OpenAI or MongoDB credentials.

**Decision** Show **Saved reports** in the production navigation. Save a snapshot of the demo report under a single browser-local key, then reopen that snapshot using the existing report layout. The list is labelled **Saved in this browser**. The development list still reads live reports from MongoDB on the local server.

| Check | Observed result |
| --- | --- |
| Production build and start | Ran `npm run lint`, then `npm run build` and `npm run start` in the clean dependency copy. All passed. Build and start ran without OpenAI or MongoDB credentials. |
| Production browser at 375px and 1440px | Opened **Saved reports** from the navigation, saved Jeux Video Du Net in the demo, refreshed, and reopened it from the list. Revisiting the demo showed the existing save, and the list contained one entry. Refreshing the reopened report preserved the evidence date, citations, recommendation, and Unknown fields. The browser made zero API or external requests. A fresh browser context had no saved report. |
| Local development | Loaded the MongoDB list and reopened an existing live report with OpenAI disabled. Production returned HTTP 404 for the MongoDB save endpoint and live report detail route. |

**Next decision and result** Ready for review. Verification used the local production server. Vercel remains unverified pending deployment.

### Saved report deletion

**Decision** Add a **Delete** action to each saved report row and detail view. The confirmation dialog names the merchant and focuses **Cancel** when opened. Confirming removes the browser snapshot or the selected MongoDB record. The MongoDB endpoint keeps the local-development and origin checks used for saving.

**Checks** Chromium at 375px and 1440px in the local production build verified cancellation, deletion from the list and detail view, persistence after refresh, and saving again with zero browser API requests. Development checks used two temporary MongoDB reports to verify that cancel preserved the report and deleting one left the other available. Cross-origin requests and invalid IDs were rejected, and the MongoDB delete endpoint returned 404 in production. Lint and build passed.

## Sprint 7A — Accounts

**Goal** Require an account for the app and guided demo. Keep sign-in, sign-up, and Better Auth's endpoints public, and preserve legacy saved reports pending ownership in 7B.

**Decision** Use Better Auth email and password with the MongoDB adapter and the existing server-side MongoDB connection. The signup endpoint validates required names and email, optional company and job function, and matching passwords. Password confirmation is discarded after validation. Private pages redirect without a valid server session, and private APIs return HTTP 401. New demo saves stay in the browser under the signed-in account. Legacy MongoDB records and browser saves are left intact and unavailable through the app. [Better Auth MongoDB adapter](https://better-auth.com/docs/adapters/mongo) · [Better Auth Next.js integration](https://better-auth.com/docs/integrations/next)

| Check | Observed result |
| --- | --- |
| Signup and sign-in | Against the local production build and configured MongoDB, created temporary accounts with and without optional fields. Verified the stored profile and hashed password, and confirmed that password confirmation was absent from the stored records. A mismatched confirmation and a direct signup request missing required fields both failed before creating an account. |
| Session and logout | Signup and sign-in opened the merchant form. Refreshing preserved the session. Sign-out returned to Sign in, and replaying the revoked session cookie against a private API returned HTTP 401. |
| Local account check | The project owner confirmed signup, sign-in, logout, and session persistence with a test account. The local browser origin must match `BETTER_AUTH_URL`. The workspace uses `http://127.0.0.1:3000`. |
| Password visibility | Chromium at 375px and 1440px verified that the password and confirmation eye buttons toggle independently, preserve the entered values, and work by pointer or keyboard. |
| Direct access | Signed-out requests to the home, demo, target markets, and saved-report pages redirected to Sign in. All private API handlers returned HTTP 401, and Better Auth's session endpoint was publicly reachable. |
| Saved data | Saved and reopened a new demo report with OpenAI disabled. A second account using the same browser could not see it. Signed-in requests to legacy MongoDB detail and mutation endpoints returned HTTP 404. The existing MongoDB record and legacy browser key were still present after the check. |
| Lint and build | Passed with `npm run lint` and `npm run build`. |

**Result** Accounts are complete. Vercel release checks, email verification, and password reset remain scheduled for 7D.

## Sprint 7B — Private Saved Reports in MongoDB

**Observation** After 7A, **Save report** was available only in the demo. The live-report form had no save action, and the old MongoDB routes rejected access while reports lacked ownership checks.

**Decision** Restore **Save report** for live research. Store the validated snapshot with the verified Better Auth user ID in `marketpilot_saved_reports`. Scope listing, reopening, deduplication, and deletion to that owner. Leave ownerless legacy records intact and unavailable. Demo saves continue to use browser storage.

**Checks** In the local production build, researched Jeux Video Du Net live, saved it from the merchant report, and confirmed the full snapshot and matching account ID in MongoDB. Refresh and reopen preserved the research date and made no new research request. Repeat saves kept one row. A second account could neither see, open, nor delete the first account's report. A supplied owner ID was ignored, and the same snapshot could be saved separately by the second account. Cancel preserved the report and confirmed deletion removed only the owner's selected row. Signed-out mutations returned HTTP 401 and the cross-origin delete returned HTTP 403. Lint and build passed. Temporary test records were cleaned up.

**Result** Account-owned live reports are complete. Sprint 7C is next for signup tracking and private export.

## Sprint 7C — Weekly signup sync to Notion

**Goal** Sync Better Auth profiles from MongoDB to the private [MarketPilot-AI / users database](https://app.notion.com/p/430ce98e72fe816896f9f61a7c0b1eda) every Monday at 08:00 UTC. MongoDB remains the source of truth.

**Decision** Vercel Cron calls `GET /api/cron/sync-signups` with `Authorization: Bearer <CRON_SECRET>`. The route checks it before connecting to either service. It copies first name, last name, email, company, job function, and `createdAt` as **Signup date**. It leaves **Last sign-in** unset on new rows and omits the property from updates. The sync matches by **MongoDB User ID**, skips unchanged rows, and uses a MongoDB lease to keep overlapping invocations from writing. After an uncertain create, the lease stays in place for up to two minutes so a rerun can check for the row before creating it again. Logs contain counts and fixed error categories. [Vercel Cron authentication](https://vercel.com/docs/schedules/cron-jobs/manage-cron-jobs) · [Notion data source query](https://developers.notion.com/reference/query-a-data-source)

### Setup before deployment

1. In Notion, create an internal connection in the same workspace and grant **Read content**, **Insert content**, and **Update content**. Open the private database and add the connection through the **Connections** menu. Keep the database shared only with the intended reviewers. [Notion connection setup](https://developers.notion.com/guides/notion-api/quick-start)
2. Add **MongoDB User ID** as a **Text** property. Keep **First name** as Title, **Last name** and **Company** as Text, **Email** as Email, **Job function** as Select with the signup choices, and **Signup date** and **Last sign-in** as Date. For any manually entered rows representing existing accounts, fill in their verified MongoDB IDs before the first run to match those rows. The sync uses the ID for matching.
3. In the Vercel project's **Settings → Environment Variables**, set the values below for **Production**. Keep the token and secret in server-side variables. The existing `MONGODB_URI` must point to the app database with the Better Auth user collection and permit reads there and writes to the sync locks collection.

   | Variable | Value |
   | --- | --- |
   | `NOTION_API_KEY` | Internal connection token from Notion. |
   | `NOTION_DATA_SOURCE_ID` | `430ce98e-72fe-813c-ab4c-000b79c1f5e2` for the verified destination. Use the data source ID rather than the parent database ID. |
   | `CRON_SECRET` | A new random secret of at least 16 characters, for example one generated with `openssl rand -hex 32`. Vercel supplies it in the bearer header. |

4. After deploying, check that Vercel lists one job for `0 8 * * 1` and inspect the first run's counts in the function logs. If a partial run fails, invoke the protected route again after the error is resolved and any lease has expired. If duplicate IDs are reported, correct the affected Notion rows before rerunning. [Vercel Cron management](https://vercel.com/docs/schedules/cron-jobs/manage-cron-jobs)

### Verification

| Check | Observed result |
| --- | --- |
| First sync and rerun | The production build read two synthetic users from an isolated MongoDB database and created two rows in a local Notion API mock. A rerun reported both unchanged, with the same two rows. Signup date matched `createdAt` and Last sign-in stayed blank. |
| Profile change | Changed one user's company and job function in MongoDB. The next sync updated the same Notion page ID and kept the row count at two. |
| Overlap and partial failure | A parallel request returned `already_running`. Simulated a create that wrote its row but returned HTTP 500. After simulating lease expiry, a rerun matched that row by ID and kept the total at three. |
| Authorization and logging | Missing and wrong bearer secrets returned HTTP 401 before either service was used. The Cron secret did not authenticate the live research API. The logs contained counts and sanitised errors. |
| Lint and build | Passed with `npm run lint` and `npm run build`. |

### Local live Notion check — 9 December 2026

Ran the production build locally with one synthetic Better Auth account in a separate MongoDB database. The usual database settings stayed intact. The cron endpoint used the bearer secret from `.env.local` and the real Notion connection.

| Run | Created | Updated | Unchanged | Verified in Notion |
| --- | ---: | ---: | ---: | --- |
| First run | 1 | 0 | 0 | Exactly one row matched the synthetic account's MongoDB User ID. Signup date matched MongoDB's `createdAt` to the minute, and Last sign-in was blank. |
| Rerun | 0 | 0 | 1 | The same page ID was returned, and exactly one row still matched the account. |

The live readback showed that Notion drops seconds and milliseconds from Signup date. This test's MongoDB timestamp was `2026-12-09T09:32:23.725Z` and Notion returned `2026-12-09T09:32:00.000Z`. The sync now writes and compares at minute precision. Lint and build passed after the adjustment.

**Result** The live connection and ID property worked locally. The source test account and its Notion row remain available for review. Vercel configuration and the first scheduled invocation remain unverified. [Synthetic test row](https://app.notion.com/p/Sprint-7C-431ce98e72fe813a98c3d2bc311ef9bd)

## Sprint 7D — Prepare for public launch

**Decision** Require a verified email in Better Auth and reject existing unverified sessions at the app's shared server check. Sign-up sends a verification email, and Sign in links to resend and password recovery. Both link types expire after an hour. Password reset requests use the same response for registered and unregistered addresses, and a successful reset revokes existing sessions. Resend sends transactional mail after the API response. Tokens stay in email link fragments until the user submits a POST, and email delivery logs use fixed categories and provider status only. [Better Auth email and password](https://better-auth.com/docs/authentication/email-password) · [Resend email API](https://resend.com/docs/api-reference/emails/send-email)

### Sender setup

1. Add a sending domain or subdomain in Resend, publish its required DNS records, and wait for verification. Turn off link tracking for authentication emails so links open directly on MarketPilot AI. [Resend domains](https://resend.com/docs/dashboard/domains/introduction)
2. Set `RESEND_API_KEY` to a server-side key with sending access and `AUTH_EMAIL_FROM` to an address on that verified domain. Use the environment-specific `BETTER_AUTH_URL` for the exact browser origin that should open the links. Keep tokens and links out of application logs and test output.
3. Set `PRIVACY_CONTACT_EMAIL` to a monitored address and check that the signup privacy link shows it.

### Privacy details to confirm before publishing

- Confirm the controller's name, contact address, applicable legal bases, and the complaint contact for the intended audience. [European Commission guidance on data rights](https://commission.europa.eu/law/law-topic/data-protection/information-individuals_en)
- Confirm retention periods and deletion procedures for accounts, saved reports, session and email records, backups, logs, and the private Notion export. Define how a request is verified and how deletions are carried through MongoDB and Notion. The current notice describes the absence of an automatic account or export deletion schedule.
- Confirm the production service providers, access to the private signup database, and any international transfer disclosures.

### Local verification

| Check | Observed result |
| --- | --- |
| Signup and verification | Chromium opened the privacy notice from signup, created a synthetic account, and confirmed that unverified sign-in returned HTTP 403. The captured verification email verified the account, and manual sign-in opened the app. |
| Existing account and link recovery | An existing unverified test account received a resend and could sign in after verification. An invalid verification link and an expired reset link both offered a way to request a new link. A valid verification link worked when opened from the same tab after an invalid one. |
| Password reset | Registered and unregistered addresses received the same HTTP status and JSON response. A captured reset link changed the password. The old password failed and the new password signed in. Application output contained no mail credentials or link tokens. |
| Saved report | A verified account researched Jeux Video Du Net live, saved the report in the isolated MongoDB database, and reopened it after refresh without another research request. |
| Lint and build | Passed with `npm run lint` and `npm run build` in a clean dependency copy. |

The local checks used synthetic accounts in a temporary MongoDB database and a local capture of Resend requests. Real inbox delivery and Vercel Preview checks remain pending. No production deployment was made.

### Preview without an email sender

Set the server-side variable `AUTH_REQUIRE_EMAIL_VERIFICATION=false` for the Preview environment and redeploy Preview. This allows password signup and sign-in without `RESEND_API_KEY` or `AUTH_EMAIL_FROM`. Signup opens the app, and Better Auth keeps `emailVerified` false until the address is actually verified. The app still requires a valid session. Resend and password reset require a sender, and their links stay hidden without one.

Verification is required when the setting is unset, `true`, or any value other than `false`. In that mode, signup requires a configured sender and unverified accounts are denied sign-in and private access, even if they already have a session from optional mode. Keep the default for production pending Preview review.

Local Chromium checks on the production build passed in all three configurations. With `false` and no sender, a new account signed up, opened the app, signed out, and signed in again with `emailVerified` still false. With the default and no sender, signup returned HTTP 503 with the delivery message, unverified sign-in returned HTTP 403, and the private API rejected the prior unverified session. With `true` and a local email capture service, signup and email verification worked, and sign-in succeeded after verification. Lint and build passed. Preview and production were left for review.

### Vercel Preview checklist

- [ ] Use a Preview deployment and a separate test MongoDB database. Set `MONGODB_URI`, `BETTER_AUTH_SECRET`, `RESEND_API_KEY`, `AUTH_EMAIL_FROM`, and `PRIVACY_CONTACT_EMAIL` for Preview. With Vercel system variables enabled, leave `BETTER_AUTH_URL` unset to use the generated HTTPS deployment URL. Open that deployment URL in the browser so the origin matches. Use a scoped OpenAI key if testing live research. [Vercel system environment variables](https://vercel.com/docs/environment-variables/system-environment-variables)
- [ ] Confirm real delivery to a test inbox for signup, resend, and reset. Follow the links on the Preview origin with an authorized account if Preview protection applies. Test an existing unverified account, a rejected unverified login, and an expired link with its recovery action. [Vercel Preview access](https://vercel.com/docs/deployments/sharing-deployments)
- [ ] Confirm the reset request gives the same response for known and unknown addresses. Verify that the new password works, the old one fails, and any prior sessions were revoked.
- [ ] Confirm a saved live report opens after refresh under the verified owner and check the privacy notice on mobile.
- [ ] Check that Preview uses test-only data and credentials. Confirm the production signup sync configuration and privacy sign-off before any production deployment.
