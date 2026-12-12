-- EAGLE follow-ups

-- Shared team-directory profiles (invited/demo members) have no auth user.
drop policy if exists "EAGLE read shared profiles" on public.profiles;
create policy "EAGLE read shared profiles" on public.profiles for select
  using (user_id is null and auth.uid() is not null);

-- Founders may delete their own startups, not just platform admins.
drop policy if exists "EAGLE delete startups" on public.startups;
create policy "EAGLE delete startups" on public.startups for delete
  using (public.eagle_can(id, 'canManageStartupSettings'));

-- Invitations carry the invitee name so the team list can show pending people.
alter table public.invitations add column if not exists full_name text;
