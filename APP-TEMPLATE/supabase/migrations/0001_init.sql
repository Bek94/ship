-- APP-TEMPLATE base schema: profiles (plan + credits), Stripe event log, analytics events.
-- Run in Supabase → SQL Editor, or with `supabase db push`.

-- Profiles: one row per auth user. Billing columns are written only by the server (secret key).
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  stripe_customer_id text unique,
  plan text,                      -- plan id from src/config/product.ts
  subscription_status text,       -- Stripe status: active, trialing, past_due, canceled...
  credits integer not null default 0 check (credits >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "read own profile" on public.profiles;
create policy "read own profile" on public.profiles
  for select to authenticated using ((select auth.uid()) = id);
-- No insert/update/delete policies: users can't edit their own plan or credits.

-- Create a profile on sign-up, with free starter credits.
-- Change the 5 to match product.freeCredits.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, email, credits) values (new.id, new.email, 5)
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Atomic credit helpers. Only the server (secret key) may call them.
create or replace function public.add_credits(p_user uuid, p_amount int)
returns int language sql security definer set search_path = '' as $$
  update public.profiles set credits = credits + p_amount, updated_at = now()
  where id = p_user returning credits;
$$;

-- Returns the new balance, or null if the user doesn't have enough credits.
create or replace function public.consume_credits(p_user uuid, p_amount int)
returns int language sql security definer set search_path = '' as $$
  update public.profiles set credits = credits - p_amount, updated_at = now()
  where id = p_user and credits >= p_amount returning credits;
$$;

revoke all on function public.add_credits(uuid, int) from public, anon, authenticated;
revoke all on function public.consume_credits(uuid, int) from public, anon, authenticated;
grant execute on function public.add_credits(uuid, int) to service_role;
grant execute on function public.consume_credits(uuid, int) to service_role;

-- Stripe webhook idempotency: each event is processed once.
create table if not exists public.stripe_events (
  id text primary key,
  type text not null,
  created_at timestamptz not null default now()
);
alter table public.stripe_events enable row level security;

-- Simple analytics. Written by /api/track and server code; read from the dashboard SQL editor.
create table if not exists public.events (
  id bigint generated always as identity primary key,
  name text not null,
  user_id uuid references auth.users (id) on delete set null,
  anon_id text,
  path text,
  props jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists events_name_created_idx on public.events (name, created_at desc);
alter table public.events enable row level security;
-- No policies on stripe_events/events: only the secret key can read or write them.

-- Handy views for the weekly review (run in SQL editor):
--   select name, count(*) from events where created_at > now() - interval '7 days' group by 1 order by 2 desc;
--   select date_trunc('day', created_at) d, count(distinct coalesce(user_id::text, anon_id)) from events group by 1 order by 1;

-- New Supabase projects don't auto-grant table access to the API roles. RLS still limits rows.
-- Add grants for any table you create in a later migration too.
grant usage on schema public to anon, authenticated, service_role;
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
grant select on public.profiles to authenticated;
