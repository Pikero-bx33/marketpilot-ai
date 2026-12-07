# MarketPilot AI

A Next.js starter using the App Router, TypeScript, Tailwind CSS, and ESLint.

## Local development

```bash
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). The home page is in `app/page.tsx`.

Set `OPENAI_RESEARCH_MODEL` in `.env.local` to override the server-side model for live merchant research, target market comparison, prospect discovery, and AI reports from saved evidence. These flows default to `gpt-6-luna` when the variable is unset or blank. Restart the dev server after changing `.env.local`.

## Checks

```bash
npm run lint
npm run build
```

Git ignores `.env` and `.env*` files.
