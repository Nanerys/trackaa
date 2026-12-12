# EAGLE

Code name for the backend hardening build. The user says "go eagle" to start it.
Payments have a separate trigger: "go bach".

## Goal

Replace the single JSON workspace blob with real Supabase tables, real row level
security, real invitations, and server-side enforcement of member scopes and
action permissions.

## Applied to production

Four migrations were applied to `hvylegtalkhukreydfyo` (the user chose direct
production rollout over a development branch):

- `20261211_eagle_normalize.sql` - normalized tables, permission helpers, RLS,
  storage bucket and policies, realtime publication, and a full backfill from
  `trackaa_workspaces.state`.
- `20261211_eagle_fixes.sql` - shared team-directory profiles stay readable,
  founders can delete their own startups, invitations carry `full_name`.
- `20261211_eagle_load_rpc.sql` - one RLS-scoped RPC returns the whole workspace
  in a single request instead of 14 concurrent PostgREST calls.

Tables now in place: `startups`, `startup_memberships`, `profiles`, `tasks`,
`blockers`, `milestones`, `roadmap_items`, `calendar_events`, `interactions`,
`assets`, `finances`, `status_reports`, `task_columns`, `channels`, `messages`,
`invitations`, `notifications`, plus the private `startup-assets` Storage bucket.

## Server-side rules

- `eagle_is_member(startup_id)` and `eagle_can(startup_id, permission)` are
  security-definer helpers used by every table policy.
- Creating a startup inserts a founder membership in a trigger.
- Assets with `visible_to = 'selected'` require the viewer id or their profile
  id in `allowed_member_ids`.
- Invitations are tokens. `eagle_get_invitation(token)` is public, and
  `eagle_accept_invitation(token)` is single use, expires, checks the email, and
  writes the membership and profile atomically.
- Storage paths are `startup_id/asset-id/filename` and policies use
  `storage.foldername(name)`.

## Client state

- `src/lib/eagle.ts` loads through `eagle_load_workspace()` and writes only
  changed rows with `syncEntities(previous, next)`.
- `AppContext` keeps the same public API. Entity arrays now come from EAGLE
  tables; the blob is only a compatibility mirror for the admin dashboard and a
  rollback copy. Writes are enforced by RLS.
- `/invite?token=...` looks up the invitation, signs the user in or up, accepts
  it, and opens the startup.
- Realtime is published for all entity tables. The client does not subscribe to
  them yet. Payments use their own subscription channel.

## Still to do

1. Rewrite the admin dashboard to read normalized tables instead of the blob
   mirror, then stop writing entities to `trackaa_workspaces`.
2. Move file uploads from base64 data URLs into `startup-assets` with signed
   URLs. The bucket and policies exist; upload code does not use them yet.
3. Add Realtime subscriptions for messages, channels and notifications.
4. Replace the diff-sync with per-action mutations backed by React Query. The
   dependency is installed but unused.
5. Send invitation emails from an Edge Function (Resend or SendGrid) and show
   the invite link in the UI when email is not configured.
6. Enforce permissions in Comms and status badges. Several actions still rely
   on client-side checks only, though RLS blocks unauthorized writes.
