create table public.email_subscribers (
 email text primary key check (email=lower(btrim(email)) and length(email) between 5 and 254 and email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'),
 status text not null default 'pending' check(status in ('pending','confirmed','unsubscribed')),
 locale text not null check(locale in ('tr','en','ar')),
 source text not null check(source in ('home','store','smart-finds','wooden-boxes')),
 consent_version text not null default 'newsletter-v1',
 consented_at timestamptz not null default now(),
 last_requested_at timestamptz not null default now(),
 confirmed_at timestamptz,
 unsubscribed_at timestamptz,
 confirmation_hash text unique,
 confirmation_expires_at timestamptz,
 unsubscribe_token uuid not null default gen_random_uuid() unique
);
alter table public.email_subscribers enable row level security;
revoke all on public.email_subscribers from public,anon,authenticated;
grant select(email,status,locale,source,consent_version,consented_at,confirmed_at,unsubscribed_at) on public.email_subscribers to authenticated;
grant select,insert,update,delete on public.email_subscribers to service_role;
do $policy$
declare admin_id uuid;
begin
 select id into strict admin_id from auth.users where lower(email)='info@turkorientalgifts.com' and email_confirmed_at is not null;
 execute format('create policy "Verified store admin reads newsletter records" on public.email_subscribers for select to authenticated using ((select auth.uid())=%L::uuid)',admin_id);
end $policy$;
create index email_subscribers_last_requested_idx on public.email_subscribers(last_requested_at);
create function public.newsletter_claim(p_email text,p_locale text,p_source text,p_hash text)
returns uuid language plpgsql security invoker set search_path=public as $$
declare v_token uuid;
begin
  perform pg_advisory_xact_lock(73192451);
  if (select count(*) from public.email_subscribers where last_requested_at > now()-interval '10 minutes')>=20 then return null; end if;
  insert into public.email_subscribers(email,locale,source,confirmation_hash,confirmation_expires_at)
  values(p_email,p_locale,p_source,p_hash,now()+interval '48 hours')
  on conflict(email) do update set status='pending',locale=excluded.locale,source=excluded.source,consent_version='newsletter-v1',
    consented_at=now(),last_requested_at=now(),confirmed_at=null,unsubscribed_at=null,
    confirmation_hash=excluded.confirmation_hash,confirmation_expires_at=excluded.confirmation_expires_at
  where email_subscribers.status<>'confirmed' and email_subscribers.last_requested_at < now()-interval '24 hours'
  returning unsubscribe_token into v_token;
  return v_token;
end $$;
revoke all on function public.newsletter_claim(text,text,text,text) from public,anon,authenticated;
grant execute on function public.newsletter_claim(text,text,text,text) to service_role;