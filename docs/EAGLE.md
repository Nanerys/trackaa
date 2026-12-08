# EAGLE

Code name for the backend hardening build. When the user says "go eagle", start this work.

## Goal
Replace the single JSON workspace blob with real Supabase tables, real row level security, real invitations, and server-side enforcement of member scopes and action permissions.

## Scope
1. Normalize data:
   - `startup_memberships(user_id, startup_id, role, permissions)`
   - `assets(id, startup_id, visibility, allowed_member_ids, storage_path, ...)`
   - `invitations(id, email, startup_id, token, role, permissions, invited_by, expires_at, accepted_at)`
   - Keep `trackaa_workspaces` only for UI preferences during migration.
2. RLS:
   - Startups visible only to members.
   - Assets visible to members, and for `visible_to = 'selected'` require the user id in `allowed_member_ids`.
   - Storage policies scoped by `startup_id/<asset-id>`.
   - `WITH CHECK` or RPCs that verify membership permissions for writes.
3. Invitations:
   - Edge Function sends email on invitation insert using Resend or SendGrid.
   - `/invite?token=...` accept page verifies token, signs user up or in, inserts membership.
   - Tokens expire and are single use. Invites are per startup.
4. Client migration:
   - Per-table queries and mutations with React Query instead of blob sync.
   - Identity from `supabase.auth.getUser()`.
   - Realtime subscriptions for messages and notifications.
   - Signed URLs for files in Supabase Storage.
5. Secrets:
   - Anon key stays public in `VITE_` env vars.
   - Service role key only in Edge Functions.
   - Google OAuth secret in Supabase Auth settings.
6. Validate on a Supabase development branch before production.

Current state: member and asset edits persist through the workspace blob. Scoping and visibility are client-side only. Invitations are local demo objects, not emails.
