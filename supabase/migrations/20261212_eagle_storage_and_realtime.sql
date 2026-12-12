-- EAGLE: profile asset bucket and realtime coverage for every entity table.

insert into storage.buckets (id, name, public)
values ('profile-assets', 'profile-assets', false)
on conflict (id) do nothing;

drop policy if exists "EAGLE profile storage read" on storage.objects;
create policy "EAGLE profile storage read" on storage.objects for select
  using (
    bucket_id = 'profile-assets'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "EAGLE profile storage insert" on storage.objects;
create policy "EAGLE profile storage insert" on storage.objects for insert
  with check (
    bucket_id = 'profile-assets'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "EAGLE profile storage update" on storage.objects;
create policy "EAGLE profile storage update" on storage.objects for update
  using (
    bucket_id = 'profile-assets'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "EAGLE profile storage delete" on storage.objects;
create policy "EAGLE profile storage delete" on storage.objects for delete
  using (
    bucket_id = 'profile-assets'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

do $$
declare t text;
begin
  foreach t in array array[
    'interactions', 'finances', 'status_reports', 'roadmap_items', 'task_columns'
  ] loop
    if not exists (
      select 1 from pg_publication_tables
      where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = t
    ) then
      execute format('alter publication supabase_realtime add table public.%I', t);
    end if;
  end loop;
end $$;
