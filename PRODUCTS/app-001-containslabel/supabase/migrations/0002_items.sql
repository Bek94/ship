-- ContainsLabel: saved menu items and a print log (audit trail for inspections).

create table if not exists public.items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 120),
  ingredients text check (char_length(ingredients) <= 2000),
  allergens text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists items_user_idx on public.items (user_id, name);
alter table public.items enable row level security;

drop policy if exists "own items" on public.items;
create policy "own items" on public.items
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create table if not exists public.print_jobs (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  format text not null,
  label_count int not null,
  lines jsonb not null default '[]'::jsonb, -- [{name, allergens, qty}] as printed
  created_at timestamptz not null default now()
);
create index if not exists print_jobs_user_idx on public.print_jobs (user_id, created_at desc);
alter table public.print_jobs enable row level security;

drop policy if exists "own print jobs" on public.print_jobs;
create policy "own print jobs" on public.print_jobs
  for select to authenticated using ((select auth.uid()) = user_id);
-- Inserts go through the server (secret key) so the log can't be edited by users.

-- Shop name printed on labels (Pro).
alter table public.profiles add column if not exists shop_name text check (char_length(shop_name) <= 80);

-- No free starter credits for this product.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, email, credits) values (new.id, new.email, 0)
  on conflict (id) do nothing;
  return new;
end;
$$;
