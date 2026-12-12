# Trackaa 2.0 — The All-in-One Operating System for Early-Stage Startup Founders

Trackaa unifies the foundational operational workflows of a startup into a single, cohesive hub:

- **Execution Engine**: Daily tasks with intelligent date grouping (Today, Overdue, Upcoming), assignee capacity indicators, and blocker resolutions with institutional audit narratives.
- **Founder Asset Vault**: Permanent secure vault for SAFE notes, investor pitch decks, brand vector kits, PRDs, and essential hyperlinks.
- **Startup Finance & Runway Hub**: Lightweight cash accounting (Capital In vs. Operational Burn, dynamic 30-day runway projection, and receipt attachments).
- **Customer Discovery**: Structured interview logging with stakeholder roles, founder insights, verbatim client notes, and multi-file attachment evidence (up to 5 documents/screenshots).
- **Apple-Inspired Design Language**: Translucent glassmorphism (`backdrop-blur-2xl`), deep space obsidian navy (`#0A111E`), vibrant action green (`#00C389` / `#10B981`), and uncluttered layouts.

---

## Getting Started

### 1. Development Server
```bash
npm run dev
```
Runs the local development server at `http://localhost:5173`.

### 2. Production Build
```bash
npm run build
```
Typechecks with `tsc` and bundles for production via `vite`.

### 3. Preview Production Build
```bash
npm run preview
```

### 4. Installable app (PWA)
Trackaa has a web app manifest and a service worker. On HTTPS or localhost, use
your browser's "Install app" action to add it to the home screen or desktop.
The app shell is cached for offline opening. Supabase auth, data, storage and
realtime requests are never cached, so live data still needs a connection.
App icons live in `public/icons`, the manifest in `public/manifest.webmanifest`,
and the service worker in `public/sw.js`.

---

## Supabase

Trackaa uses Supabase for authentication and per-user workspace persistence.

1. Copy `.env.example` to `.env.local` and fill in your project URL and publishable/anon key.
2. Apply `supabase/migrations/20261201_trackaa_workspace.sql` to your project (creates `trackaa_workspaces` with RLS and the demo user).
3. Sign up with email/password, or use the demo account:

   **demo@trackaa.app** / **TrackaaDemo2026!**

   Invited member demo (switch between startups from the header): **member@trackaa.app** / **MemberDemo2026!**

Workspace state is synced to `public.trackaa_workspaces` for the signed-in user; theme and demo data are included. Google OAuth can be enabled later in Supabase Auth and wired via `signInWithOAuth`.

---

## Bachs subscription payments

Bachs is the payment gateway for Trackaa subscriptions. Checkout is hosted by Bachs; **webhooks are the only source of truth for access** — the success redirect never grants a plan.

### Architecture

- `src/pages/LandingPage.tsx` — pricing slider (5 tiers × monthly/yearly) starts a checkout.
- `src/pages/Billing.tsx` — plan picker, status, and "Manage billing".
- `src/pages/BillingSuccess.tsx` — waits for the webhook before showing the result.
- `src/context/BillingContext.tsx` — reads `public.trackaa_subscriptions` (RLS: own row only).
- `supabase/functions/bachs-checkout` — verifies the Supabase JWT, creates a hosted checkout session.
- `supabase/functions/bachs-portal` — creates a customer portal session.
- `supabase/functions/bachs-webhook` — verifies `X-Bachs-Signature-V2`, deduplicates events, writes subscription state.
- `supabase/migrations/20261211_bachs_subscriptions.sql` — subscription + webhook event tables.

Subscription state is tracked for display; the workspace is **not** locked out for free users.

### Setup (sandbox first)

1. Create a sandbox key (`sk_sandbox_...`) in the Bachs Developer Portal.
2. Seed the catalog and copy the printed product map:

   ```bash
   BACHS_API_KEY=sk_sandbox_... node scripts/create-bachs-products.mjs
   ```

3. Set Edge Function secrets (never commit these or prefix them with `VITE_`):

   ```bash
   supabase secrets set \
     BACHS_API_URL=https://sandbox-api.bachs.io \
     BACHS_API_KEY=sk_sandbox_... \
     BACHS_WEBHOOK_SECRET=whsec_... \
     BACHS_PLAN_PRODUCTS='{"solo_monthly":"prod_...","solo_yearly":"prod_...","core_monthly":"prod_...","core_yearly":"prod_...","venture_monthly":"prod_...","venture_yearly":"prod_...","squad_monthly":"prod_...","squad_yearly":"prod_...","studio_monthly":"prod_...","studio_yearly":"prod_..."}' \
     APP_URL=https://your-app.vercel.app
   ```

4. Deploy the functions:

   ```bash
   supabase functions deploy bachs-checkout
   supabase functions deploy bachs-portal
   supabase functions deploy bachs-webhook --no-verify-jwt
   ```

5. In **Bachs Developer Portal > Webhooks**, add your endpoint:

   ```
   https://hvylegtalkhukreydfyo.supabase.co/functions/v1/bachs-webhook
   ```

   Subscribe to: `customer.subscription.created`, `customer.subscription.updated`, `customer.subscription.deleted`, `invoice.paid`, `invoice.payment_failed`. Put its `whsec_...` signing secret into `BACHS_WEBHOOK_SECRET`.

6. Set `APP_URL` (and optionally `CHECKOUT_SUCCESS_URL` / `CHECKOUT_CANCEL_URL`) to a public URL — Bachs refuses localhost and private IPs, including in sandbox.

### Test the loop

1. Sign in, open **Billing**, choose a plan and pay with the sandbox test card.
2. Confirm `customer.subscription.created` and `invoice.paid` arrive at the webhook with a `200` response.
3. The success page activates the plan only after the webhook writes the row.
4. Use **Manage billing** to open the Bachs customer portal and cancel; `customer.subscription.updated` / `.deleted` should follow.

### Going live

Sandbox and production share nothing. Recreate the products with `BACHS_API_URL=https://api.bachs.io` and a `sk_live_` key, update `BACHS_PLAN_PRODUCTS`, swap `BACHS_API_KEY`, register a production webhook endpoint, and use its new signing secret. See the [Bachs go-live checklist](https://docs.bachs.io/get-started/go-live-checklist).

---

## Official Logos & Brand Tokens
The official Trackaa logo assets are loaded from:
- Light Mode Wordmark: `/public/trackaa-logo-light.png`
- Dark Mode Wordmark: `/public/trackaa-logo-dark.png`
- Dynamic Responsive Mark: `/public/trackaa-mark-dark.png`
