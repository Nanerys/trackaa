-- Trackaa workspace state + demo user
-- Applied to project hvylegtalkhukreydfyo via the Supabase MCP.

create table if not exists public.trackaa_workspaces (
  user_id uuid primary key references auth.users(id) on delete cascade,
  state jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.trackaa_workspaces enable row level security;

drop policy if exists "Users manage their own workspace" on public.trackaa_workspaces;
create policy "Users manage their own workspace"
  on public.trackaa_workspaces for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create or replace function public.trackaa_touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

drop trigger if exists trackaa_workspaces_touch on public.trackaa_workspaces;
create trigger trackaa_workspaces_touch
  before update on public.trackaa_workspaces
  for each row execute function public.trackaa_touch_updated_at();

-- Demo login: demo@trackaa.app / TrackaaDemo2026!
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password,
  email_confirmed_at, created_at, updated_at, last_sign_in_at,
  confirmation_token, recovery_token, email_change_token_new,
  email_change, email_change_token_current, reauthentication_token,
  raw_app_meta_data, raw_user_meta_data, is_super_admin
)
values (
  '00000000-0000-0000-0000-000000000000'::uuid,
  gen_random_uuid(), 'authenticated', 'authenticated', 'demo@trackaa.app',
  extensions.crypt('TrackaaDemo2026!', extensions.gen_salt('bf')),
  now(), now(), now(), now(), '', '', '', '', '', '',
  '{"provider":"email","providers":["email"]}'::jsonb,
  '{"full_name":"Demo Founder"}'::jsonb,
  false
)
on conflict do nothing;

insert into auth.identities (
  id, user_id, provider_id, identity_data, provider,
  last_sign_in_at, created_at, updated_at
)
select gen_random_uuid(), u.id, u.id::text,
  jsonb_build_object('sub', u.id::text, 'email', u.email, 'email_verified', true),
  'email', now(), now(), now()
from auth.users u
where u.email = 'demo@trackaa.app'
on conflict do nothing;

-- Invited member demo login: member@trackaa.app / MemberDemo2026!
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password,
  email_confirmed_at, created_at, updated_at, last_sign_in_at,
  confirmation_token, recovery_token, email_change_token_new,
  email_change, email_change_token_current, reauthentication_token,
  raw_app_meta_data, raw_user_meta_data, is_super_admin
)
values (
  '00000000-0000-0000-0000-000000000000'::uuid,
  gen_random_uuid(), 'authenticated', 'authenticated', 'member@trackaa.app',
  extensions.crypt('MemberDemo2026!', extensions.gen_salt('bf')),
  now(), now(), now(), now(), '', '', '', '', '', '',
  '{"provider":"email","providers":["email"]}'::jsonb,
  '{"full_name":"Demo Member"}'::jsonb,
  false
)
on conflict do nothing;

insert into auth.identities (
  id, user_id, provider_id, identity_data, provider,
  last_sign_in_at, created_at, updated_at
)
select gen_random_uuid(), u.id, u.id::text,
  jsonb_build_object('sub', u.id::text, 'email', u.email, 'email_verified', true),
  'email', now(), now(), now()
from auth.users u
where u.email = 'member@trackaa.app'
on conflict do nothing;

insert into public.trackaa_workspaces (user_id, state)
select m.id,
  jsonb_set(
    jsonb_set(
      jsonb_set(d.state, '{currentUser,id}', to_jsonb(m.id::text)),
      '{currentUser,email}', to_jsonb('member@trackaa.app'::text)
    ),
    '{currentUser,full_name}', to_jsonb('Demo Member'::text)
  )
from auth.users m, public.trackaa_workspaces d
where m.email = 'member@trackaa.app'
  and d.user_id = (select id from auth.users where email = 'demo@trackaa.app')
on conflict do nothing;

-- Admin dashboard: admin@trackaa.app / TrackaaAdmin2026!
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password,
  email_confirmed_at, created_at, updated_at, last_sign_in_at,
  confirmation_token, recovery_token, email_change_token_new,
  email_change, email_change_token_current, reauthentication_token,
  raw_app_meta_data, raw_user_meta_data, is_super_admin
)
values (
  '00000000-0000-0000-0000-000000000000'::uuid,
  gen_random_uuid(), 'authenticated', 'authenticated', 'admin@trackaa.app',
  extensions.crypt('TrackaaAdmin2026!', extensions.gen_salt('bf')),
  now(), now(), now(), now(), '', '', '', '', '', '',
  '{"provider":"email","providers":["email"],"role":"admin"}'::jsonb,
  '{"full_name":"Trackaa Admin"}'::jsonb,
  false
)
on conflict do nothing;

insert into auth.identities (
  id, user_id, provider_id, identity_data, provider,
  last_sign_in_at, created_at, updated_at
)
select gen_random_uuid(), u.id, u.id::text,
  jsonb_build_object('sub', u.id::text, 'email', u.email, 'email_verified', true),
  'email', now(), now(), now()
from auth.users u
where u.email = 'admin@trackaa.app'
on conflict do nothing;

drop policy if exists "Admins manage all workspaces" on public.trackaa_workspaces;
create policy "Admins manage all workspaces"
  on public.trackaa_workspaces for all
  using (coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin')
  with check (coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin');

-- Support tickets from app users, visible and manageable by admins
create table if not exists public.support_tickets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  email text not null,
  subject text not null,
  message text not null,
  status text not null default 'open' check (status in ('open','in_progress','resolved')),
  reply text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.support_tickets enable row level security;

drop policy if exists "Users create their own tickets" on public.support_tickets;
create policy "Users create their own tickets"
  on public.support_tickets for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users read their own tickets" on public.support_tickets;
create policy "Users read their own tickets"
  on public.support_tickets for select
  using (auth.uid() = user_id);

drop policy if exists "Admins manage all tickets" on public.support_tickets;
create policy "Admins manage all tickets"
  on public.support_tickets for all
  using (coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin')
  with check (coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin');

-- Threaded conversation between user and admin on each ticket
alter table public.support_tickets
  add column if not exists conversation jsonb not null default '[]'::jsonb;

update public.support_tickets
set conversation = jsonb_build_array(
  jsonb_build_object('sender','user','message',message,'created_at',created_at)
) || case when reply is not null and reply <> '' then
  jsonb_build_array(jsonb_build_object('sender','admin','message',reply,'created_at',updated_at))
else '[]'::jsonb end
where jsonb_array_length(conversation) = 0;
