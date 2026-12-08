# MarketPilot AI

MarketPilot AI is a mobile-first sales acquisition app and a portfolio project for learning how to build with AI. It helps a sales researcher compare markets for a dropshipping category, qualify merchants with cited evidence, find relevant contacts, and prepare editable outreach for human review.

## Run locally

Use Node.js 22 or later and run these commands from the repository root.

```bash
npm ci
npm run dev
```

Open **Try the demo** for the public walkthrough, or choose **Research live** in the local app after configuring an API key. The demo uses France, Video games, and saved evidence for Jeux Video Du Net. It runs without an OpenAI API key or MongoDB. [Home](http://127.0.0.1:3000) · [Open the demo directly](http://127.0.0.1:3000/demo)

### Optional local configuration

Set these server-side variables in `.env.local` and restart the dev server after changes. Git ignores `.env.local`.

| Variable | Purpose |
| --- | --- |
| `OPENAI_API_KEY` | Enables live research. |
| `OPENAI_RESEARCH_MODEL` | Overrides `gpt-6-luna` for merchant research, market comparison, prospect discovery, and contact research. |
| `MONGODB_URI` | Enables saving and reopening live reports on the local development server. |

## Checks

```bash
npm run lint
npm run build
```

See the [portfolio case study](docs/PORTFOLIO.md), [workflow log](docs/WORKFLOW.md), and [roadmap](docs/ROADMAP.md).
