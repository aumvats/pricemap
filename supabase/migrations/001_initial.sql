-- PriceMap initial schema

create table profiles (
  id uuid references auth.users primary key,
  email text,
  plan text default 'free',
  vat_count_today int default 0,
  vat_count_reset timestamptz default now(),
  created_at timestamptz default now()
);

create table projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null,
  name text not null,
  base_currency text default 'USD',
  tiers jsonb default '[]',
  overrides jsonb default '{}',
  settings jsonb default '{}',
  widget_theme text default 'light',
  status text default 'draft',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table ipapi_usage (
  date date primary key default current_date,
  count int default 0
);

alter table profiles enable row level security;
alter table projects enable row level security;

create policy "own profile" on profiles for all using (auth.uid() = id);
create policy "own projects" on projects for all using (auth.uid() = user_id);
