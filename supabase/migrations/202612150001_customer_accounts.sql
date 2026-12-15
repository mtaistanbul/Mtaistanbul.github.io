-- Customer accounts and consent foundation for Turk Oriental Gifts.
-- Apply only after the Supabase project is created and the existing schema.sql is installed.

create table if not exists public.customer_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.customer_consents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  consent_type text not null check (consent_type in ('privacy_notice','marketing_email')),
  policy_version text not null,
  granted boolean not null,
  recorded_at timestamptz not null default now()
);

alter table public.customer_cases
  add column if not exists customer_id uuid references auth.users(id) on delete set null;

create index if not exists customer_profiles_email_idx
  on public.customer_profiles (lower(email));
create index if not exists customer_consents_user_recorded_idx
  on public.customer_consents (user_id, recorded_at desc);
create index if not exists customer_cases_customer_created_idx
  on public.customer_cases (customer_id, created_at desc);

-- Keep the customer profile synchronized with Supabase Auth.
create or replace function public.sync_customer_profile()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.customer_profiles (id, email, updated_at)
  values (new.id, lower(new.email), now())
  on conflict (id) do update
    set email = excluded.email,
        updated_at = now();
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_or_updated on auth.users;
create trigger on_auth_user_created_or_updated
  after insert or update of email on auth.users
  for each row execute procedure public.sync_customer_profile();

alter table public.customer_profiles enable row level security;
alter table public.customer_consents enable row level security;

drop policy if exists "Customers can read their own profile" on public.customer_profiles;
create policy "Customers can read their own profile"
  on public.customer_profiles for select
  to authenticated
  using (auth.uid() = id);

drop policy if exists "Customers can read their own consent history" on public.customer_consents;
create policy "Customers can read their own consent history"
  on public.customer_consents for select
  to authenticated
  using (auth.uid() = user_id);

-- No browser-side writes: profile/consent/case writes are performed by trusted
-- server-side functions. The service-role key must never be exposed to the site.
revoke all on public.customer_profiles from anon, authenticated;
grant select on public.customer_profiles to authenticated;
revoke all on public.customer_consents from anon, authenticated;
grant select on public.customer_consents to authenticated;
revoke all on public.customer_cases from anon, authenticated;
