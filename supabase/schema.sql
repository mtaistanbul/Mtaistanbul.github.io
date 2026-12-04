-- MTA Istanbul Customer Care: private case storage
-- Run in Supabase SQL Editor. Public users must never query this table directly.
create extension if not exists pgcrypto;

create table if not exists public.customer_cases (
  id uuid primary key default gen_random_uuid(),
  case_number text not null unique,
  order_number text,
  customer_email text not null,
  destination_country text not null,
  issue_type text not null,
  description text not null,
  status text not null default 'received'
    check (status in ('received','under_review','awaiting_customer','replacement_offered','refund_processing','resolved','closed')),
  resolution_summary text,
  access_token_hash text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists customer_cases_case_number_idx on public.customer_cases(case_number);
create index if not exists customer_cases_created_at_idx on public.customer_cases(created_at desc);

alter table public.customer_cases enable row level security;
revoke all on public.customer_cases from anon, authenticated;
-- Access is exclusively through Edge Functions using the server-side service role key.
