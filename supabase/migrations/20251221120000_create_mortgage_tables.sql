create table public.mortgage_simulations (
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

create table public.mortgage_settings (
  id uuid primary key default gen_random_uuid(),
  default_interest_rate_annual numeric not null default 9.9,
  min_down_payment_percent numeric not null default 20.0,
  max_term_years integer not null default 35,
  legal_notice text default 'Simulação apenas para fins informativos. Valores podem variar conforme análise bancária.',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Insert default settings
insert into public.mortgage_settings (default_interest_rate_annual, min_down_payment_percent, max_term_years)
values (9.9, 20.0, 35);
