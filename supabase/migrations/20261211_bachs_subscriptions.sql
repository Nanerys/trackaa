-- Bachs subscription state + webhook idempotency
-- Applied to project hvylegtalkhukreydfyo via the Supabase MCP.

-- One subscription per Trackaa user. Written only by the bachs-webhook Edge
-- Function (service role); users can read their own row from the browser.
create table if not exists public.trackaa_subscriptions (
  user_id uuid primary key references auth.users(id) on delete cascade,
  customer_id text,
  subscription_id text,
  product_id text,
  plan text,
  cycle text,
  status text,
  current_period_end timestamptz,
  cancel_at_period_end boolean not null default false,
  checkout_id text,
  last_event_at timestamptz,
  last_payment_failed_at timestamptz,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.trackaa_subscriptions enable row level security;

drop policy if exists "Users read own subscription" on public.trackaa_subscriptions;
create policy "Users read own subscription"
  on public.trackaa_subscriptions for select
  using (auth.uid() = user_id);

-- No insert/update/delete policies: only the service role (Edge Function) writes.

drop trigger if exists trackaa_subscriptions_touch on public.trackaa_subscriptions;
create trigger trackaa_subscriptions_touch
  before update on public.trackaa_subscriptions
  for each row execute function public.trackaa_touch_updated_at();

-- Bachs delivers at-least-once. Store each event id so duplicates are ignored.
create table if not exists public.bachs_webhook_events (
  event_id text primary key,
  event_type text not null,
  event_created_at timestamptz,
  received_at timestamptz not null default now(),
  payload jsonb not null default '{}'::jsonb
);

alter table public.bachs_webhook_events enable row level security;
-- No policies: only the service role (Edge Function) reads and writes.

-- Stream subscription changes to the signed-in user's browser.
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'trackaa_subscriptions'
  ) then
    alter publication supabase_realtime add table public.trackaa_subscriptions;
  end if;
end $$;
