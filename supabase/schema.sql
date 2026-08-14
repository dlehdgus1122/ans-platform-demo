-- ANS Phase 1 schema (run in the Supabase SQL editor)

create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  source text not null check (source in ('visa-check', 'employers-notify', 'contact')),
  payload jsonb not null default '{}',
  created_at timestamptz not null default now()
);

create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  slot_start timestamptz not null,
  name text not null,
  email text not null,
  phone text,
  topic text,
  visa_result jsonb,
  meet_link text,
  created_at timestamptz not null default now(),
  -- one booking per slot: double-booking is prevented by the database
  constraint bookings_slot_start_unique unique (slot_start)
);

-- Row Level Security: the app talks to these tables through API routes using the
-- service role key, so lock the tables down for anon/authenticated clients.
alter table public.leads enable row level security;
alter table public.bookings enable row level security;

-- Migration for databases created before meet_link existed (safe to re-run):
alter table public.bookings add column if not exists meet_link text;
