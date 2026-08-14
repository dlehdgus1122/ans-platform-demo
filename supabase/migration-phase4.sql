-- Phase 4: employer directory (PRD F4 / 2-4) — run in the Supabase SQL editor

create table if not exists public.employers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  industry text not null,
  state text not null,          -- AU state/territory code (NSW, VIC, …)
  city text,
  sponsor boolean not null default false,
  roles text,                   -- comma-separated hiring roles
  description text,
  website text,
  created_at timestamptz not null default now()
);
alter table public.employers enable row level security;
