-- Ensure mortgage_settings table exists
create table if not exists public.mortgage_settings (
  id uuid primary key default gen_random_uuid(),
  default_interest_rate_annual numeric not null default 9.9,
  min_down_payment_percent numeric not null default 20.0,
  max_term_years integer not null default 35,
  legal_notice text default 'Simulação apenas para fins informativos. Valores podem variar conforme análise bancária.',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Ensure mortgage_simulations table exists
create table if not exists public.mortgage_simulations (
  id uuid primary key default gen_random_uuid(),
  property_id uuid references public.properties(id),
  property_value numeric not null,
  down_payment numeric not null,
  financed_value numeric not null,
  term_years integer not null,
  interest_rate_annual numeric not null,
  monthly_installment numeric not null,
  total_paid numeric not null,
  lead_name text,
  lead_whatsapp text,
  lead_income numeric,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create property_mortgage_settings table for per-property financing configuration
create table if not exists public.property_mortgage_settings (
  id uuid primary key default gen_random_uuid(),
  property_id uuid references public.properties(id) unique not null,
  interest_rate_annual numeric,
  min_down_payment_percent numeric,
  max_term_years integer,
  custom_notice text,
  use_custom_settings boolean default true,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS on all tables
alter table public.mortgage_settings enable row level security;
alter table public.mortgage_simulations enable row level security;
alter table public.property_mortgage_settings enable row level security;

-- Policies for mortgage_settings (anyone can read global defaults, only admins can modify)
drop policy if exists "Anyone can view mortgage settings" on public.mortgage_settings;
create policy "Anyone can view mortgage settings" on public.mortgage_settings
  for select using (true);

drop policy if exists "Only admins can update mortgage settings" on public.mortgage_settings;
create policy "Only admins can update mortgage settings" on public.mortgage_settings
  for update using (is_admin(auth.uid()));

drop policy if exists "Only admins can insert mortgage settings" on public.mortgage_settings;
create policy "Only admins can insert mortgage settings" on public.mortgage_settings
  for insert with check (is_admin(auth.uid()));

-- Policies for mortgage_simulations (anyone can insert, only admins can view)
drop policy if exists "Anyone can insert mortgage simulations" on public.mortgage_simulations;
create policy "Anyone can insert mortgage simulations" on public.mortgage_simulations
  for insert with check (true);

drop policy if exists "Admins can view all mortgage simulations" on public.mortgage_simulations;
create policy "Admins can view all mortgage simulations" on public.mortgage_simulations
  for select using (is_admin(auth.uid()));

-- Policies for property_mortgage_settings (anyone can read, only admins can modify)
drop policy if exists "Anyone can view property mortgage settings" on public.property_mortgage_settings;
create policy "Anyone can view property mortgage settings" on public.property_mortgage_settings
  for select using (true);

drop policy if exists "Only admins can update property mortgage settings" on public.property_mortgage_settings;
create policy "Only admins can update property mortgage settings" on public.property_mortgage_settings
  for update using (is_admin(auth.uid()));

drop policy if exists "Only admins can insert property mortgage settings" on public.property_mortgage_settings;
create policy "Only admins can insert property mortgage settings" on public.property_mortgage_settings
  for insert with check (is_admin(auth.uid()));

drop policy if exists "Only admins can delete property mortgage settings" on public.property_mortgage_settings;
create policy "Only admins can delete property mortgage settings" on public.property_mortgage_settings
  for delete using (is_admin(auth.uid()));

-- Insert default global settings if none exist
insert into public.mortgage_settings (default_interest_rate_annual, min_down_payment_percent, max_term_years)
select 9.9, 20.0, 35
where not exists (select 1 from public.mortgage_settings);
