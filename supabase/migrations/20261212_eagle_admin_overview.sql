-- EAGLE admin overview: aggregate counts from normalized tables.
-- Admin-only; returns one row per user with a workspace or a membership.

create or replace function public.eagle_admin_overview()
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if not public.eagle_is_admin() then
    raise exception 'Not authorized';
  end if;

  return coalesce((
    select jsonb_agg(
      jsonb_build_object(
        'user_id', u.id::text,
        'email', u.email,
        'full_name', coalesce(
          p.full_name,
          u.raw_user_meta_data ->> 'full_name',
          split_part(u.email, '@', 1)
        ),
        'updated_at', coalesce(p.updated_at, u.created_at),
        'startups', coalesce((
          select jsonb_agg(jsonb_build_object('id', s.id, 'name', s.name, 'stage', s.stage))
          from public.startups s
          join public.startup_memberships m on m.startup_id = s.id
          where m.user_id = u.id
        ), '[]'::jsonb),
        'task_count', (select count(*) from public.tasks t
          join public.startup_memberships m on m.startup_id = t.project_id where m.user_id = u.id),
        'task_completed', (select count(*) from public.tasks t
          join public.startup_memberships m on m.startup_id = t.project_id
          where m.user_id = u.id and t.completed),
        'blocker_count', (select count(*) from public.blockers b
          join public.startup_memberships m on m.startup_id = b.project_id where m.user_id = u.id),
        'blocker_resolved', (select count(*) from public.blockers b
          join public.startup_memberships m on m.startup_id = b.project_id
          where m.user_id = u.id and b.resolved),
        'feedback_count', (select count(*) from public.interactions i
          join public.startup_memberships m on m.startup_id = i.project_id where m.user_id = u.id),
        'event_count', (select count(*) from public.calendar_events e
          join public.startup_memberships m on m.startup_id = e.project_id where m.user_id = u.id)
      ) order by u.email
    )
    from auth.users u
    left join public.profiles p on p.user_id = u.id
    where exists (select 1 from public.trackaa_workspaces w where w.user_id = u.id)
       or exists (select 1 from public.startup_memberships m where m.user_id = u.id)
  ), '[]'::jsonb);
end $$;

grant execute on function public.eagle_admin_overview() to authenticated;
