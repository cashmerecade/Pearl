# Pearl

A calm, private money tracker. Bills first, budgets that stay out of the way, savings goals you can actually see, and a subscription watch that tells you when a price goes up.

Built with **TanStack Start** (React 19, plain JavaScript) on the **Base44** platform: file-based routes, server functions, and a managed database with per-user row-level security.

## What it does

- **Home** — what's left to spend this month, upcoming bills, anything that needs a category, and a nudge when a subscription price changes.
- **Progress** — budgets, emergency fund, debt payoff and investments, each with a detail view and history.
- **Transactions** — search, filter and re-categorize. Pearl learns your merchants as you correct them.
- **Accounts** — checking, credit cards, savings, brokerage, retirement and loans, plus net worth over time.
- **Subscriptions** — scans a year of charges for repeating payments, shows the monthly total, and flags any that cost more than they used to.
- **Calendar** — bill due dates and light daily habits (water, gym) without turning into a health app.
- **Settings** — categories, statement uploads, friend goal sharing (percentages only), data export and deletion, two-factor authentication.

## Run it locally

```bash
npm ci
npm run dev        # http://localhost:3000
```

If you are working against a Base44 app from your own machine:

```bash
base44 login       # once per machine
base44 link        # once per clone
base44 dev         # local backend + app together
```

## Build

```bash
npm run build      # -> dist/client (assets) + dist/server (the Worker)
npm run preview    # serve the production build locally
```

There is no `index.html` — the document is rendered on the server from `src/routes/__root.jsx`.

## Environment

Bank linking uses Plaid. Copy `.env.example` to `.env` for local runs, or set the same names as secrets in the Base44 dashboard (Secrets):

| Name | Purpose |
| --- | --- |
| `PLAID_CLIENT_ID` | Plaid client id |
| `PLAID_SECRET` | Plaid secret |
| `PLAID_ENV` | `sandbox` or `production` |

Secrets are read in server code only (`src/lib/plaid.server.js`); nothing is exposed to the browser. Bank linking is optional — statements can be uploaded as CSV or PDF instead.

## Project layout

```
src/routes/            one file per URL (TanStack Router)
  __root.jsx           document, providers, fonts, favicon
  _authed.jsx          sign-in gate + app shell for every private page
  _authed/             home, progress, transactions, accounts, subscriptions, calendar, settings
  login, register, …   auth pages
src/components/        UI, grouped by area (home, accounts, progress, subscriptions, pearl, …)
src/lib/               server functions, finance math, Plaid, subscription detection
base44/entities/       database schemas and access rules (one .jsonc per entity)
```

## Privacy

Every record is scoped to the person who created it by the row-level security rules in `base44/entities/*.jsonc`. Friends see goal percentages only when you switch sharing on — never balances, account names or transactions.

## Notes

- `src/routeTree.gen.ts` is generated on every dev/build run — never edit it.
- Styling is Tailwind with the design tokens in `src/index.css`: warm pearl neutrals, dusty mauve `#C1A9BD`, deep plum `#8C6B87`, espresso ink `#1E1918`, Fraunces for display type and Plus Jakarta Sans for body.
