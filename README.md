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

## Official Logos & Brand Tokens
The official Trackaa logo assets are loaded from:
- Light Mode Wordmark: `/public/trackaa-logo-light.png`
- Dark Mode Wordmark: `/public/trackaa-logo-dark.png`
- Dynamic Responsive Mark: `/public/trackaa-mark-dark.png`
