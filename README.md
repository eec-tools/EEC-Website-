# Elan Exports Consultancy (EEC) — Website

Marketing site and buyer/supplier portal for Elan Exports Consultancy, a Singapore
Headquartered sourcing and procurement consultancy connecting global buyers with verified
manufacturers across India and Asia.

## Tech stack

- **Frontend** (`frontend/`): Next.js (App Router). Public pages are statically prerendered at build
  time. Deployed on Vercel. Company identity and contact details live in one file,
  `frontend/src/constants/company.js`; edit it to update the footer, contact page and legal pages.
- **Backend** (`backend/`): Express API, backed by Supabase Postgres (with an in-memory
  fallback for local development). Deployed on Vercel as serverless functions.

## Setup

### Frontend

```bash
cd frontend
yarn install
yarn dev        # dev server at http://localhost:3000
yarn build      # production build (next build)
yarn lint       # eslint src
```

### Backend

```bash
cd backend
npm install
npm start        # node server.js, http://localhost:8000
npm run dev      # same, with --watch for auto-restart
npm test         # node --test tests/*.test.js (requires the server already running)
```

Both apps read config from a local `.env` file in their own directory (`frontend/.env`,
`backend/.env`) — see `backend/.env.example` for every variable the backend expects
(database, JWT, Google OAuth, AWS S3, SMTP).

## Where to edit site content

Wording from the December 2026 website brief lives in `frontend/src/constants/`:

- `siteContent.js`: the six-stage sourcing journey, engagement models, homepage service cards, "why buyers trust EEC",
  industry expertise, Insights copy, homepage FAQs, and the Contact form's service and industry options.
- `serviceStages.js`: the Services page (one entry per stage, with its anchor, deliverable and enquiry button).
- `insights.js`: Insights articles (add an entry to `ARTICLES`; the file explains each field).
- `company.js`: company identity and contact details, as before.

Brand colours are the CSS variables at the top of `frontend/src/index.css` (Deep Ink, Emerald Teal, Global Blue,
Fresh Lime, Soft Mist, Muted Gold). Enquiry links such as `/contact?service=supplier-search` or
`/contact?industry=home-textiles` preselect the matching option on the Contact form.

EEC no longer offers services to suppliers: `/for-suppliers` redirects to the homepage and
`/export-readiness-application` to `/services` (see `frontend/next.config.js`). The supplier portal and supplier
onboarding (`/supplier`, `/supplier/apply`) are still there for operational use but are not linked from the public site.

## Public legal pages

`/privacy-policy`, `/terms`, `/data-deletion` and `/contact` are public (no login). `/privacy` redirects to
`/privacy-policy`. The contact form posts to `POST /api/leads`, protected by a honeypot field, a minimum
fill time and a per-IP rate limit.
