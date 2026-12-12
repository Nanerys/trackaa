-- EAGLE: normalize the workspace blob into real tables with RLS.
-- Applied to hvylegtalkhukreydfyo. Blob is kept only for UI preferences and rollback.

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------

create or replace function public.eagle_ts(v text)
returns timestamptz language plpgsql immutable as $$
begin
  if v is null or v = '' then return null; end if;
  return v::timestamptz;
exception when others then return null;
end $$;

create or replace function public.eagle_num(v text)
returns numeric language plpgsql immutable as $$
begin
  if v is null or v = '' then return 0; end if;
  return v::numeric;
exception when others then return 0;
end $$;

create or replace function public.eagle_bool(v text, fallback boolean default false)
returns boolean language plpgsql immutable as $$
begin
  if v is null or v = '' then return fallback; end if;
  return v::boolean;
exception when others then return fallback;
end $$;

create or replace function public.eagle_json_text_array(v jsonb)
returns text[] language sql immutable as $$
  select coalesce(array_agg(e #>> '{}'), '{}'::text[])
  from jsonb_array_elements(case when jsonb_typeof(v) = 'array' then v else '[]'::jsonb end) e;
$$;

create or replace function public.eagle_is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin';
$$;

-- Membership helpers are defined after the tables they read (see below).

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

create table if not exists public.startups (
  id text primary key,
  name text not null default '',
  description text,
  stage text,
  status text,
  priority text,
  due_date text,
  logo_url text,
  website_url text,
  archived boolean not null default false,
  settings_access_user_ids jsonb not null default '[]'::jsonb,
  created_at timestamptz,
  updated_at timestamptz
);

create table if not exists public.startup_memberships (
  user_id uuid not null references auth.users(id) on delete cascade,
  startup_id text not null references public.startups(id) on delete cascade,
  role text,
  permissions jsonb not null default '{}'::jsonb,
  invited_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  primary key (user_id, startup_id)
);

create table if not exists public.profiles (
  id text primary key,
  user_id uuid unique references auth.users(id) on delete set null,
  full_name text,
  email text,
  role text,
  department text,
  hierarchy_path text,
  avatar_url text,
  active_status text,
  unread_count integer not null default 0,
  permissions jsonb not null default '{}'::jsonb,
  temporary_password text,
  is_admin boolean not null default false,
  startup_ids jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.task_columns (
  id text primary key,
  name text not null,
  "order" integer not null default 0,
  startup_id text,
  updated_at timestamptz not null default now()
);

create table if not exists public.tasks (
  id text primary key,
  project_id text not null,
  title text not null,
  due_date text,
  completed boolean not null default false,
  priority text,
  assigned_to text,
  tagged_member_ids jsonb not null default '[]'::jsonb,
  attachments jsonb not null default '[]'::jsonb,
  milestone_id text,
  milestone_condition_id text,
  column_id text,
  event_id text,
  visibility text not null default 'team',
  created_at timestamptz,
  updated_at timestamptz not null default now()
);

create table if not exists public.blockers (
  id text primary key,
  project_id text not null,
  description text not null,
  severity text not null default 'medium',
  resolved boolean not null default false,
  resolution text,
  created_at timestamptz,
  resolved_at text,
  resolved_by text,
  attachments jsonb not null default '[]'::jsonb,
  event_id text,
  updated_at timestamptz not null default now()
);

create table if not exists public.milestones (
  id text primary key,
  project_id text not null,
  title text not null,
  description text,
  start_date text,
  end_date text,
  completed_date text,
  status text not null default 'planned',
  conditions jsonb not null default '[]'::jsonb,
  item_id text,
  updated_at timestamptz not null default now()
);

create table if not exists public.roadmap_items (
  id text primary key,
  project_id text not null,
  title text not null,
  description text,
  color text,
  start_date text,
  end_date text,
  created_at timestamptz,
  updated_at timestamptz not null default now()
);

create table if not exists public.calendar_events (
  id text primary key,
  project_id text not null,
  title text not null,
  event_date text not null,
  event_time text,
  description text,
  location text,
  created_at timestamptz,
  updated_at timestamptz not null default now()
);

create table if not exists public.interactions (
  id text primary key,
  project_id text not null,
  customer_name text,
  customer_role text,
  date text,
  handler_id text,
  handler_name text,
  handler_report text,
  client_notes text,
  attachment_urls jsonb not null default '[]'::jsonb,
  interaction_type text,
  event_id text,
  created_at timestamptz,
  updated_at timestamptz not null default now()
);

create table if not exists public.assets (
  id text primary key,
  project_id text not null,
  title text not null,
  category text,
  asset_type text,
  file_url text,
  external_url text,
  file_size numeric,
  file_extension text,
  tags jsonb not null default '[]'::jsonb,
  created_by text,
  visible_to text not null default 'team',
  allowed_member_ids jsonb not null default '[]'::jsonb,
  created_at timestamptz,
  updated_at timestamptz not null default now()
);

create table if not exists public.finances (
  id text primary key,
  project_id text not null,
  transaction_type text not null,
  category text not null,
  amount numeric not null default 0,
  currency text not null default 'USD',
  transaction_date text,
  description text,
  receipt_url text,
  created_by text,
  created_at timestamptz,
  updated_at timestamptz not null default now()
);

create table if not exists public.status_reports (
  id text primary key,
  startup_id text not null,
  content text,
  author_id text,
  author_name text,
  author_avatar text,
  created_at timestamptz,
  color text,
  custom_color text,
  updated_at timestamptz not null default now()
);

create table if not exists public.channels (
  id text primary key,
  startup_id text not null,
  name text not null,
  description text,
  is_common_room boolean not null default false,
  is_subgroup boolean not null default false,
  created_by text,
  member_ids jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.messages (
  id text primary key,
  startup_id text not null,
  channel_id text,
  dm_user_id text,
  sender_id text,
  sender_name text,
  sender_avatar text,
  sender_hierarchy text,
  text text,
  "timestamp" text,
  attachment jsonb,
  event_id text,
  updated_at timestamptz not null default now()
);

create table if not exists public.invitations (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  startup_id text not null,
  token text not null unique default encode(gen_random_bytes(24), 'hex'),
  role text,
  permissions jsonb not null default '{}'::jsonb,
  invited_by uuid references auth.users(id) on delete set null,
  expires_at timestamptz not null default (now() + interval '7 days'),
  accepted_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  body text,
  path text,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Membership helpers (after tables exist)
-- ---------------------------------------------------------------------------

create or replace function public.eagle_is_member(p_startup_id text)
returns boolean language sql stable security definer set search_path = public as $$
  select public.eagle_is_admin() or exists (
    select 1 from public.startup_memberships
    where startup_id = p_startup_id and user_id = auth.uid()
  );
$$;

create or replace function public.eagle_can(p_startup_id text, p_permission text)
returns boolean language sql stable security definer set search_path = public as $$
  select public.eagle_is_admin() or exists (
    select 1 from public.startup_memberships m
    where m.startup_id = p_startup_id
      and m.user_id = auth.uid()
      and coalesce((m.permissions ->> p_permission)::boolean, false)
  );
$$;

create or replace function public.eagle_shares_startup(p_user uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select public.eagle_is_admin() or exists (
    select 1 from public.startup_memberships a
    join public.startup_memberships b on b.startup_id = a.startup_id
    where a.user_id = auth.uid() and b.user_id = p_user
  );
$$;

-- ---------------------------------------------------------------------------
-- Startup creator becomes a member automatically (server-side, not client-side)
-- ---------------------------------------------------------------------------

create or replace function public.eagle_startup_creator_membership()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then return new; end if;
  insert into public.startup_memberships (user_id, startup_id, role, permissions)
  values (
    auth.uid(), new.id, 'Founder',
    '{"canViewRoadmap":true,"canEditRoadmap":true,"canViewFeedback":true,"canEditFeedback":true,"canViewFinances":true,"canEditFinances":true,"canViewVault":true,"canEditVault":true,"canManageTasks":true,"canManageBlockers":true,"canCreateSubgroups":true,"canDirectMessage":true,"canManageStartupSettings":true}'::jsonb
  )
  on conflict (user_id, startup_id) do nothing;
  return new;
end $$;

drop trigger if exists eagle_startup_creator_membership on public.startups;
create trigger eagle_startup_creator_membership
  after insert on public.startups
  for each row execute function public.eagle_startup_creator_membership();

-- ---------------------------------------------------------------------------
-- Invitation RPCs (token lookup for anonymous visitors, atomic acceptance)
-- ---------------------------------------------------------------------------

create or replace function public.eagle_get_invitation(p_token text)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'email', email,
    'startup_id', startup_id,
    'role', role,
    'startup_name', (select name from public.startups where id = startup_id),
    'expires_at', expires_at,
    'accepted_at', accepted_at
  )
  from public.invitations where token = p_token;
$$;
grant execute on function public.eagle_get_invitation(text) to anon, authenticated;

create or replace function public.eagle_accept_invitation(p_token text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v public.invitations%rowtype;
  v_email text;
  v_name text;
begin
  select * into v from public.invitations where token = p_token for update;
  if not found then return jsonb_build_object('error', 'Invitation not found.'); end if;
  if v.accepted_at is not null then return jsonb_build_object('error', 'Invitation has already been used.'); end if;
  if v.expires_at < now() then return jsonb_build_object('error', 'This invitation has expired.'); end if;

  select lower(email), coalesce(raw_user_meta_data ->> 'full_name', split_part(email, '@', 1))
    into v_email, v_name from auth.users where id = auth.uid();

  if v_email is null then return jsonb_build_object('error', 'Sign in first.'); end if;
  if v_email <> lower(v.email) then
    return jsonb_build_object('error', 'Sign in with the invited email address.');
  end if;

  insert into public.startup_memberships (user_id, startup_id, role, permissions, invited_by)
  values (auth.uid(), v.startup_id, coalesce(v.role, 'Member'), v.permissions, v.invited_by)
  on conflict (user_id, startup_id)
  do update set role = excluded.role, permissions = excluded.permissions;

  insert into public.profiles (id, user_id, email, full_name, role, permissions, startup_ids)
  values (
    auth.uid()::text, auth.uid(), v.email, v_name, coalesce(v.role, 'Member'), v.permissions,
    jsonb_build_array(v.startup_id)
  )
  on conflict (id) do update set
    startup_ids = public.profiles.startup_ids || jsonb_build_array(v.startup_id),
    role = excluded.role,
    permissions = excluded.permissions;

  update public.invitations set accepted_at = now() where id = v.id;
  return jsonb_build_object('ok', true, 'startup_id', v.startup_id);
end $$;
grant execute on function public.eagle_accept_invitation(text) to authenticated;

-- ---------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------

alter table public.startups enable row level security;
alter table public.startup_memberships enable row level security;
alter table public.profiles enable row level security;
alter table public.task_columns enable row level security;
alter table public.tasks enable row level security;
alter table public.blockers enable row level security;
alter table public.milestones enable row level security;
alter table public.roadmap_items enable row level security;
alter table public.calendar_events enable row level security;
alter table public.interactions enable row level security;
alter table public.assets enable row level security;
alter table public.finances enable row level security;
alter table public.status_reports enable row level security;
alter table public.channels enable row level security;
alter table public.messages enable row level security;
alter table public.invitations enable row level security;
alter table public.notifications enable row level security;

-- Startups
drop policy if exists "EAGLE read startups" on public.startups;
create policy "EAGLE read startups" on public.startups for select
  using (public.eagle_is_member(id));
drop policy if exists "EAGLE create startups" on public.startups;
create policy "EAGLE create startups" on public.startups for insert
  with check (auth.uid() is not null);
drop policy if exists "EAGLE update startups" on public.startups;
create policy "EAGLE update startups" on public.startups for update
  using (public.eagle_can(id, 'canManageStartupSettings'))
  with check (public.eagle_can(id, 'canManageStartupSettings'));
drop policy if exists "EAGLE delete startups" on public.startups;
create policy "EAGLE delete startups" on public.startups for delete
  using (public.eagle_is_admin());

-- Memberships
drop policy if exists "EAGLE read memberships" on public.startup_memberships;
create policy "EAGLE read memberships" on public.startup_memberships for select
  using (public.eagle_is_member(startup_id) or user_id = auth.uid());
drop policy if exists "EAGLE manage memberships" on public.startup_memberships;
create policy "EAGLE manage memberships" on public.startup_memberships for all
  using (public.eagle_can(startup_id, 'canManageStartupSettings') or user_id = auth.uid())
  with check (public.eagle_can(startup_id, 'canManageStartupSettings') or user_id = auth.uid());

-- Profiles
drop policy if exists "EAGLE read profiles" on public.profiles;
create policy "EAGLE read profiles" on public.profiles for select
  using (user_id = auth.uid() or public.eagle_shares_startup(user_id));
drop policy if exists "EAGLE insert own profile" on public.profiles;
create policy "EAGLE insert own profile" on public.profiles for insert
  with check (user_id = auth.uid());
drop policy if exists "EAGLE update profile" on public.profiles;
create policy "EAGLE update profile" on public.profiles for update
  using (user_id = auth.uid() or public.eagle_is_admin())
  with check (user_id = auth.uid() or public.eagle_is_admin());
drop policy if exists "EAGLE delete profile" on public.profiles;
create policy "EAGLE delete profile" on public.profiles for delete
  using (public.eagle_is_admin());

-- Task columns
-- Backfilled columns are shared defaults with no startup_id.
drop policy if exists "EAGLE read task columns" on public.task_columns;
create policy "EAGLE read task columns" on public.task_columns for select
  using (startup_id is null or public.eagle_is_member(startup_id));
drop policy if exists "EAGLE manage task columns" on public.task_columns;
create policy "EAGLE manage task columns" on public.task_columns for all
  using (
    (startup_id is null and auth.uid() is not null)
    or public.eagle_can(startup_id, 'canManageTasks')
  )
  with check (
    (startup_id is null and auth.uid() is not null)
    or public.eagle_can(startup_id, 'canManageTasks')
  );

-- Tasks
drop policy if exists "EAGLE read tasks" on public.tasks;
create policy "EAGLE read tasks" on public.tasks for select
  using (public.eagle_is_member(project_id));
drop policy if exists "EAGLE manage tasks" on public.tasks;
create policy "EAGLE manage tasks" on public.tasks for all
  using (public.eagle_can(project_id, 'canManageTasks'))
  with check (public.eagle_can(project_id, 'canManageTasks'));

-- Blockers
drop policy if exists "EAGLE read blockers" on public.blockers;
create policy "EAGLE read blockers" on public.blockers for select
  using (public.eagle_is_member(project_id));
drop policy if exists "EAGLE manage blockers" on public.blockers;
create policy "EAGLE manage blockers" on public.blockers for all
  using (public.eagle_can(project_id, 'canManageBlockers'))
  with check (public.eagle_can(project_id, 'canManageBlockers'));

-- Milestones and roadmap items
drop policy if exists "EAGLE read milestones" on public.milestones;
create policy "EAGLE read milestones" on public.milestones for select
  using (public.eagle_is_member(project_id));
drop policy if exists "EAGLE manage milestones" on public.milestones;
create policy "EAGLE manage milestones" on public.milestones for all
  using (public.eagle_can(project_id, 'canEditRoadmap'))
  with check (public.eagle_can(project_id, 'canEditRoadmap'));
drop policy if exists "EAGLE read roadmap items" on public.roadmap_items;
create policy "EAGLE read roadmap items" on public.roadmap_items for select
  using (public.eagle_is_member(project_id));
drop policy if exists "EAGLE manage roadmap items" on public.roadmap_items;
create policy "EAGLE manage roadmap items" on public.roadmap_items for all
  using (public.eagle_can(project_id, 'canEditRoadmap'))
  with check (public.eagle_can(project_id, 'canEditRoadmap'));

-- Calendar events
drop policy if exists "EAGLE read calendar events" on public.calendar_events;
create policy "EAGLE read calendar events" on public.calendar_events for select
  using (public.eagle_is_member(project_id));
drop policy if exists "EAGLE manage calendar events" on public.calendar_events;
create policy "EAGLE manage calendar events" on public.calendar_events for all
  using (public.eagle_can(project_id, 'canEditRoadmap'))
  with check (public.eagle_can(project_id, 'canEditRoadmap'));

-- Interactions
drop policy if exists "EAGLE read interactions" on public.interactions;
create policy "EAGLE read interactions" on public.interactions for select
  using (public.eagle_is_member(project_id));
drop policy if exists "EAGLE manage interactions" on public.interactions;
create policy "EAGLE manage interactions" on public.interactions for all
  using (public.eagle_can(project_id, 'canEditFeedback'))
  with check (public.eagle_can(project_id, 'canEditFeedback'));

-- Assets, with selected-member visibility enforced on the server
drop policy if exists "EAGLE read assets" on public.assets;
create policy "EAGLE read assets" on public.assets for select
  using (
    public.eagle_is_member(project_id)
    and (
      coalesce(visible_to, 'team') <> 'selected'
      or auth.uid()::text = any(public.eagle_json_text_array(allowed_member_ids))
      or exists (
        select 1 from public.profiles p
        where p.user_id = auth.uid()
          and p.id = any(public.eagle_json_text_array(allowed_member_ids))
      )
    )
  );
drop policy if exists "EAGLE manage assets" on public.assets;
create policy "EAGLE manage assets" on public.assets for all
  using (public.eagle_can(project_id, 'canEditVault'))
  with check (public.eagle_can(project_id, 'canEditVault'));

-- Finances
drop policy if exists "EAGLE read finances" on public.finances;
create policy "EAGLE read finances" on public.finances for select
  using (public.eagle_is_member(project_id));
drop policy if exists "EAGLE manage finances" on public.finances;
create policy "EAGLE manage finances" on public.finances for all
  using (public.eagle_can(project_id, 'canEditFinances'))
  with check (public.eagle_can(project_id, 'canEditFinances'));

-- Status reports: any member may post, members may read
drop policy if exists "EAGLE read status reports" on public.status_reports;
create policy "EAGLE read status reports" on public.status_reports for select
  using (public.eagle_is_member(startup_id));
drop policy if exists "EAGLE manage status reports" on public.status_reports;
create policy "EAGLE manage status reports" on public.status_reports for all
  using (public.eagle_is_member(startup_id))
  with check (public.eagle_is_member(startup_id));

-- Channels
drop policy if exists "EAGLE read channels" on public.channels;
create policy "EAGLE read channels" on public.channels for select
  using (public.eagle_is_member(startup_id));
drop policy if exists "EAGLE manage channels" on public.channels;
create policy "EAGLE manage channels" on public.channels for all
  using (
    public.eagle_is_member(startup_id)
    and (not is_subgroup or public.eagle_can(startup_id, 'canCreateSubgroups'))
  )
  with check (
    public.eagle_is_member(startup_id)
    and (not is_subgroup or public.eagle_can(startup_id, 'canCreateSubgroups'))
  );

-- Messages
drop policy if exists "EAGLE read messages" on public.messages;
create policy "EAGLE read messages" on public.messages for select
  using (public.eagle_is_member(startup_id));
drop policy if exists "EAGLE manage messages" on public.messages;
create policy "EAGLE manage messages" on public.messages for all
  using (public.eagle_is_member(startup_id))
  with check (public.eagle_is_member(startup_id));

-- Invitations
drop policy if exists "EAGLE read invitations" on public.invitations;
create policy "EAGLE read invitations" on public.invitations for select
  using (public.eagle_can(startup_id, 'canManageStartupSettings') or invited_by = auth.uid());
drop policy if exists "EAGLE create invitations" on public.invitations;
create policy "EAGLE create invitations" on public.invitations for insert
  with check (public.eagle_can(startup_id, 'canManageStartupSettings') or invited_by = auth.uid());
drop policy if exists "EAGLE update invitations" on public.invitations;
create policy "EAGLE update invitations" on public.invitations for update
  using (invited_by = auth.uid() or public.eagle_is_admin())
  with check (invited_by = auth.uid() or public.eagle_is_admin());
drop policy if exists "EAGLE delete invitations" on public.invitations;
create policy "EAGLE delete invitations" on public.invitations for delete
  using (invited_by = auth.uid() or public.eagle_is_admin());

-- Notifications
drop policy if exists "EAGLE read notifications" on public.notifications;
create policy "EAGLE read notifications" on public.notifications for select
  using (user_id = auth.uid());
drop policy if exists "EAGLE insert notifications" on public.notifications;
create policy "EAGLE insert notifications" on public.notifications for insert
  with check (user_id = auth.uid() or public.eagle_is_admin());
drop policy if exists "EAGLE update notifications" on public.notifications;
create policy "EAGLE update notifications" on public.notifications for update
  using (user_id = auth.uid());
drop policy if exists "EAGLE delete notifications" on public.notifications;
create policy "EAGLE delete notifications" on public.notifications for delete
  using (user_id = auth.uid());

-- ---------------------------------------------------------------------------
-- Storage: private bucket, paths are startup_id/asset-id/filename
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public)
values ('startup-assets', 'startup-assets', false)
on conflict (id) do nothing;

drop policy if exists "EAGLE storage read" on storage.objects;
create policy "EAGLE storage read" on storage.objects for select
  using (
    bucket_id = 'startup-assets'
    and public.eagle_is_member((storage.foldername(name))[1])
  );
drop policy if exists "EAGLE storage insert" on storage.objects;
create policy "EAGLE storage insert" on storage.objects for insert
  with check (
    bucket_id = 'startup-assets'
    and public.eagle_can((storage.foldername(name))[1], 'canEditVault')
  );
drop policy if exists "EAGLE storage update" on storage.objects;
create policy "EAGLE storage update" on storage.objects for update
  using (
    bucket_id = 'startup-assets'
    and public.eagle_can((storage.foldername(name))[1], 'canEditVault')
  );
drop policy if exists "EAGLE storage delete" on storage.objects;
create policy "EAGLE storage delete" on storage.objects for delete
  using (
    bucket_id = 'startup-assets'
    and public.eagle_can((storage.foldername(name))[1], 'canEditVault')
  );

-- ---------------------------------------------------------------------------
-- Backfill from trackaa_workspaces.state (idempotent)
-- ---------------------------------------------------------------------------

-- Real auth users become profiles and members of every startup in their workspace.
insert into public.profiles (
  id, user_id, email, full_name, role, department, hierarchy_path, avatar_url,
  active_status, unread_count, permissions, is_admin, startup_ids
)
select
  w.user_id::text, w.user_id,
  coalesce(w.state->'currentUser'->>'email', u.email),
  coalesce(w.state->'currentUser'->>'full_name', u.raw_user_meta_data->>'full_name'),
  w.state->'currentUser'->>'role',
  w.state->'currentUser'->>'department',
  w.state->'currentUser'->>'hierarchy_path',
  w.state->'currentUser'->>'avatar_url',
  coalesce(w.state->'currentUser'->>'active_status', 'offline'),
  coalesce((w.state->'currentUser'->>'unread_count')::integer, 0),
  coalesce(w.state->'currentUser'->'permissions', '{}'::jsonb),
  public.eagle_bool(w.state->'currentUser'->>'is_admin', false)
    or coalesce(u.raw_app_meta_data ->> 'role', '') = 'admin',
  coalesce(
    (select jsonb_agg(e->>'id') from jsonb_array_elements(coalesce(w.state->'startups', '[]'::jsonb)) e),
    '[]'::jsonb
  )
from public.trackaa_workspaces w
join auth.users u on u.id = w.user_id
on conflict (id) do nothing;

-- Existing demo team directory (profile ids used by tasks, messages and channels).
insert into public.profiles (id, full_name, email, role, department, hierarchy_path,
  active_status, unread_count, permissions, is_admin, startup_ids)
select
  p->>'id', p->>'full_name', p->>'email', p->>'role', p->>'department', p->>'hierarchy_path',
  coalesce(p->>'active_status', 'offline'),
  coalesce((p->>'unread_count')::integer, 0),
  coalesce(p->'permissions', '{}'::jsonb),
  public.eagle_bool(p->>'is_admin', false),
  coalesce(
    (select jsonb_agg(e->>'id') from jsonb_array_elements(coalesce(w.state->'startups', '[]'::jsonb)) e),
    '[]'::jsonb
  )
from public.trackaa_workspaces w
cross join lateral jsonb_array_elements(coalesce(w.state->'profiles', '[]'::jsonb)) p
on conflict (id) do nothing;

insert into public.startups (
  id, name, description, stage, status, priority, due_date, logo_url, website_url,
  archived, settings_access_user_ids, created_at
)
select
  e->>'id', coalesce(e->>'name', ''), e->>'description', e->>'stage', e->>'status', e->>'priority',
  e->>'due_date', e->>'logo_url', e->>'website_url',
  public.eagle_bool(e->>'archived', false),
  coalesce(e->'settings_access_user_ids', '[]'::jsonb),
  public.eagle_ts(e->>'created_at')
from public.trackaa_workspaces w
cross join lateral jsonb_array_elements(coalesce(w.state->'startups', '[]'::jsonb)) e
on conflict (id) do nothing;

insert into public.startup_memberships (user_id, startup_id, role, permissions)
select
  w.user_id, e->>'id',
  coalesce(w.state->'currentUser'->>'role', 'Founder'),
  coalesce(w.state->'currentUser'->'permissions', '{}'::jsonb)
from public.trackaa_workspaces w
cross join lateral jsonb_array_elements(coalesce(w.state->'startups', '[]'::jsonb)) e
on conflict (user_id, startup_id) do nothing;

insert into public.task_columns (id, name, "order")
select e->>'id', coalesce(e->>'name', ''), coalesce((e->>'order')::integer, 0)
from public.trackaa_workspaces w
cross join lateral jsonb_array_elements(coalesce(w.state->'taskColumns', '[]'::jsonb)) e
on conflict (id) do nothing;

insert into public.tasks (
  id, project_id, title, due_date, completed, priority, assigned_to,
  tagged_member_ids, attachments, milestone_id, milestone_condition_id, column_id,
  event_id, visibility, created_at
)
select
  e->>'id', e->>'project_id', coalesce(e->>'title', ''), e->>'due_date',
  public.eagle_bool(e->>'completed', false), e->>'priority', e->>'assigned_to',
  coalesce(e->'tagged_member_ids', '[]'::jsonb), coalesce(e->'attachments', '[]'::jsonb),
  e->>'milestone_id', e->>'milestone_condition_id', e->>'column_id', e->>'event_id',
  coalesce(e->>'visibility', 'team'), public.eagle_ts(e->>'created_at')
from public.trackaa_workspaces w
cross join lateral jsonb_array_elements(coalesce(w.state->'tasks', '[]'::jsonb)) e
on conflict (id) do nothing;

insert into public.blockers (
  id, project_id, description, severity, resolved, resolution, created_at,
  resolved_at, resolved_by, attachments, event_id
)
select
  e->>'id', e->>'project_id', coalesce(e->>'description', ''),
  coalesce(e->>'severity', 'medium'), public.eagle_bool(e->>'resolved', false), e->>'resolution',
  public.eagle_ts(e->>'created_at'), e->>'resolved_at', e->>'resolved_by',
  coalesce(e->'attachments', '[]'::jsonb), e->>'event_id'
from public.trackaa_workspaces w
cross join lateral jsonb_array_elements(coalesce(w.state->'blockers', '[]'::jsonb)) e
on conflict (id) do nothing;

insert into public.milestones (
  id, project_id, title, description, start_date, end_date, completed_date, status, conditions, item_id
)
select
  e->>'id', e->>'project_id', coalesce(e->>'title', ''), e->>'description',
  e->>'start_date', e->>'end_date', e->>'completed_date',
  coalesce(e->>'status', 'planned'), coalesce(e->'conditions', '[]'::jsonb), e->>'item_id'
from public.trackaa_workspaces w
cross join lateral jsonb_array_elements(coalesce(w.state->'milestones', '[]'::jsonb)) e
on conflict (id) do nothing;

insert into public.roadmap_items (id, project_id, title, description, color, start_date, end_date, created_at)
select
  e->>'id', e->>'project_id', coalesce(e->>'title', ''), e->>'description', e->>'color',
  e->>'start_date', e->>'end_date', public.eagle_ts(e->>'created_at')
from public.trackaa_workspaces w
cross join lateral jsonb_array_elements(coalesce(w.state->'roadmapItems', '[]'::jsonb)) e
on conflict (id) do nothing;

insert into public.calendar_events (id, project_id, title, event_date, event_time, description, location, created_at)
select
  e->>'id', e->>'project_id', coalesce(e->>'title', ''), coalesce(e->>'event_date', ''),
  e->>'event_time', e->>'description', e->>'location', public.eagle_ts(e->>'created_at')
from public.trackaa_workspaces w
cross join lateral jsonb_array_elements(coalesce(w.state->'calendarEvents', '[]'::jsonb)) e
on conflict (id) do nothing;

insert into public.interactions (
  id, project_id, customer_name, customer_role, date, handler_id, handler_name,
  handler_report, client_notes, attachment_urls, interaction_type, event_id, created_at
)
select
  e->>'id', e->>'project_id', e->>'customer_name', e->>'customer_role', e->>'date',
  e->>'handler_id', e->>'handler_name', e->>'handler_report', e->>'client_notes',
  coalesce(e->'attachment_urls', '[]'::jsonb), e->>'interaction_type', e->>'event_id',
  public.eagle_ts(e->>'created_at')
from public.trackaa_workspaces w
cross join lateral jsonb_array_elements(coalesce(w.state->'interactions', '[]'::jsonb)) e
on conflict (id) do nothing;

insert into public.assets (
  id, project_id, title, category, asset_type, file_url, external_url, file_size,
  file_extension, tags, created_by, visible_to, allowed_member_ids, created_at
)
select
  e->>'id', e->>'project_id', coalesce(e->>'title', ''), e->>'category', e->>'asset_type',
  e->>'file_url', e->>'external_url', public.eagle_num(e->>'file_size'), e->>'file_extension',
  coalesce(e->'tags', '[]'::jsonb), e->>'created_by',
  coalesce(e->>'visible_to', 'team'), coalesce(e->'allowed_member_ids', '[]'::jsonb),
  public.eagle_ts(e->>'created_at')
from public.trackaa_workspaces w
cross join lateral jsonb_array_elements(coalesce(w.state->'assets', '[]'::jsonb)) e
on conflict (id) do nothing;

insert into public.finances (
  id, project_id, transaction_type, category, amount, currency, transaction_date,
  description, receipt_url, created_by, created_at
)
select
  e->>'id', e->>'project_id', coalesce(e->>'transaction_type', 'expense'),
  coalesce(e->>'category', 'other'), public.eagle_num(e->>'amount'),
  coalesce(e->>'currency', 'USD'), e->>'transaction_date', e->>'description',
  e->>'receipt_url', e->>'created_by', public.eagle_ts(e->>'created_at')
from public.trackaa_workspaces w
cross join lateral jsonb_array_elements(coalesce(w.state->'finances', '[]'::jsonb)) e
on conflict (id) do nothing;

insert into public.status_reports (
  id, startup_id, content, author_id, author_name, author_avatar, created_at, color, custom_color
)
select
  e->>'id', e->>'startup_id', e->>'content', e->>'author_id', e->>'author_name', e->>'author_avatar',
  public.eagle_ts(e->>'created_at'), e->>'color', e->>'customColor'
from public.trackaa_workspaces w
cross join lateral jsonb_array_elements(coalesce(w.state->'statusReports', '[]'::jsonb)) e
on conflict (id) do nothing;

insert into public.channels (
  id, startup_id, name, description, is_common_room, is_subgroup, created_by, member_ids
)
select
  e->>'id', e->>'startup_id', coalesce(e->>'name', ''), e->>'description',
  public.eagle_bool(e->>'is_common_room', false), public.eagle_bool(e->>'is_subgroup', false),
  e->>'created_by', coalesce(e->'member_ids', '[]'::jsonb)
from public.trackaa_workspaces w
cross join lateral jsonb_array_elements(coalesce(w.state->'channels', '[]'::jsonb)) e
on conflict (id) do nothing;

insert into public.messages (
  id, startup_id, channel_id, dm_user_id, sender_id, sender_name, sender_avatar,
  sender_hierarchy, text, "timestamp", attachment, event_id
)
select
  e->>'id', e->>'startup_id', e->>'channel_id', e->>'dm_user_id', e->>'sender_id',
  e->>'sender_name', e->>'sender_avatar', e->>'sender_hierarchy', e->>'text', e->>'timestamp',
  e->'attachment', e->>'event_id'
from public.trackaa_workspaces w
cross join lateral jsonb_array_elements(coalesce(w.state->'messages', '[]'::jsonb)) e
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- Realtime
-- ---------------------------------------------------------------------------

do $$
declare t text;
begin
  foreach t in array array[
    'startups', 'startup_memberships', 'profiles', 'tasks', 'blockers', 'milestones',
    'calendar_events', 'assets', 'channels', 'messages', 'invitations', 'notifications'
  ] loop
    if not exists (
      select 1 from pg_publication_tables
      where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = t
    ) then
      execute format('alter publication supabase_realtime add table public.%I', t);
    end if;
  end loop;
end $$;
