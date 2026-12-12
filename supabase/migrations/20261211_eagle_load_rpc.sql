-- EAGLE single-request workspace load.
-- SECURITY INVOKER (the default), so every table's RLS policy is enforced for
-- the signed-in user. Replaces 14 concurrent PostgREST requests with one.

create or replace function public.eagle_load_workspace()
returns jsonb language plpgsql stable set search_path = public as $$
begin
  return jsonb_build_object(
    'startups', (select coalesce(jsonb_agg(to_jsonb(x)), '[]'::jsonb) from public.startups x),
    'tasks', (select coalesce(jsonb_agg(to_jsonb(x)), '[]'::jsonb) from public.tasks x),
    'blockers', (select coalesce(jsonb_agg(to_jsonb(x)), '[]'::jsonb) from public.blockers x),
    'milestones', (select coalesce(jsonb_agg(to_jsonb(x)), '[]'::jsonb) from public.milestones x),
    'interactions', (select coalesce(jsonb_agg(to_jsonb(x)), '[]'::jsonb) from public.interactions x),
    'assets', (select coalesce(jsonb_agg(to_jsonb(x)), '[]'::jsonb) from public.assets x),
    'finances', (select coalesce(jsonb_agg(to_jsonb(x)), '[]'::jsonb) from public.finances x),
    'channels', (select coalesce(jsonb_agg(to_jsonb(x)), '[]'::jsonb) from public.channels x),
    'messages', (select coalesce(jsonb_agg(to_jsonb(x)), '[]'::jsonb) from public.messages x),
    'statusReports', (select coalesce(jsonb_agg(to_jsonb(x)), '[]'::jsonb) from public.status_reports x),
    'roadmapItems', (select coalesce(jsonb_agg(to_jsonb(x)), '[]'::jsonb) from public.roadmap_items x),
    'taskColumns', (select coalesce(jsonb_agg(to_jsonb(x)), '[]'::jsonb) from public.task_columns x),
    'calendarEvents', (select coalesce(jsonb_agg(to_jsonb(x)), '[]'::jsonb) from public.calendar_events x),
    'profiles', (select coalesce(jsonb_agg(to_jsonb(x)), '[]'::jsonb) from public.profiles x),
    'invitations', (select coalesce(jsonb_agg(to_jsonb(x)), '[]'::jsonb) from public.invitations x)
  );
end $$;

grant execute on function public.eagle_load_workspace() to authenticated;
