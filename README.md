# MarketPilot AI

MarketPilot AI is a mobile-first sales acquisition app and a portfolio project for learning how to build with AI. It helps a sales researcher compare markets for a dropshipping category, qualify merchants with cited evidence, find relevant contacts, and prepare editable outreach for human review.

## Run locally

Use Node.js 22 or later and run these commands from the repository root.

```bash
npm ci
npm run dev
```

Open the app and create an account or sign in. Choose **Try the demo** for the France and Video games walkthrough using saved evidence for Jeux Video Du Net. The demo uses MongoDB for accounts and sessions. **Research live** also needs an OpenAI API key. [Home](http://127.0.0.1:3000) · [Try the demo](http://127.0.0.1:3000/demo)

### Local configuration

Set these server-side variables in `.env.local` and restart the dev server after changes. Git ignores `.env.local`.

| Variable | Purpose |
| --- | --- |
| `MONGODB_URI` | Required for accounts and sessions. Use a connection string with the application database name. |
| `BETTER_AUTH_SECRET` | Required for signing session cookies. Generate a secret with `openssl rand -base64 32`. |
| `BETTER_AUTH_URL` | App origin. Use `http://127.0.0.1:3000` locally. In Vercel Preview, it defaults to `https://${VERCEL_URL}` when unset. |
| `AUTH_REQUIRE_EMAIL_VERIFICATION` | Defaults to required. Set to `false` on the server to allow signup and sign-in without a verified email, including when a sender is unavailable. |
| `RESEND_API_KEY` | Server-side Resend sending key for verification and password reset emails. |
| `AUTH_EMAIL_FROM` | Sender address on a domain verified in Resend, such as `MarketPilot AI <accounts@your-domain.example>`. |
| `PRIVACY_CONTACT_EMAIL` | Monitored contact address for privacy requests, shown in the public notice. |
| `OPENAI_API_KEY` | Optional. Enables live research. |
| `OPENAI_RESEARCH_MODEL` | Optional. Overrides `gpt-6-luna` for merchant research, market comparison, prospect discovery, and contact research. |

Saved live reports are stored in MongoDB for the signed-in account. Saved demo reports stay in the current browser for that account. Legacy reports without an owner remain unavailable.

## Checks

```bash
npm run lint
npm run build
```

See the [portfolio case study](docs/PORTFOLIO.md), [workflow log](docs/WORKFLOW.md), and [roadmap](docs/ROADMAP.md).
