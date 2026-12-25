
alter table public.shake_invites add column request_type text not null default 'subscriber' check(request_type in ('subscriber','public'));
create table public.shake_public_send_events(
 id bigint generated always as identity primary key,
 requested_at timestamptz not null default now()
);
create index shake_public_send_events_recent on public.shake_public_send_events(requested_at);
alter table public.shake_public_send_events enable row level security;
revoke all on public.shake_public_send_events from public,anon,authenticated;
grant select,insert,delete on public.shake_public_send_events to service_role;
grant usage on sequence public.shake_public_send_events_id_seq to service_role;

create function public.shake_public_available()
returns boolean language sql stable security invoker set search_path=public as $$
 select exists(select 1 from public.shake_campaigns where status='active')
$$;

create function public.shake_public_request(p_email text,p_locale text)
returns jsonb language plpgsql security invoker set search_path=public as $$
declare c public.shake_campaigns%rowtype; i public.shake_invites%rowtype; s public.email_subscribers%rowtype; out jsonb;
begin
 if p_email is null or p_email<>lower(btrim(p_email)) or length(p_email) not between 5 and 254 or p_email !~ '^[^[:space:]@<>]+@[^[:space:]@<>]+\.[^[:space:]@<>]+$' then return jsonb_build_object('active',false,'rows','[]'::jsonb);end if;
 if p_locale not in ('en','tr','ar') or p_locale is null then p_locale:='en';end if;
 perform pg_advisory_xact_lock(73192453);
 select * into c from public.shake_campaigns where status='active' for update;
 if not found then return jsonb_build_object('active',false,'rows','[]'::jsonb);end if;
 delete from public.shake_public_send_events where requested_at<now()-interval '1 day';
 if (select count(*) from public.shake_public_send_events where requested_at>now()-interval '10 minutes')>=20
    or (select count(*) from public.shake_public_send_events)>=100 then
   return jsonb_build_object('active',true,'rows','[]'::jsonb);
 end if;
 select * into i from public.shake_invites where campaign_id=c.id and email=p_email for update;
 if found then
   if i.attempts>=3 or i.reserved_at>now()-interval '2 minutes'
      or i.send_status in ('sending','uncertain') or (i.invite_expires_at<=now() and not exists(select 1 from public.store_coupons sc where sc.code=i.coupon_code and sc.expires_at>now())) then
     return jsonb_build_object('active',true,'rows','[]'::jsonb);
   end if;
   update public.shake_invites set request_type='public',send_status='sending',attempts=attempts+1,reserved_at=now(),locale=p_locale
    where token=i.token returning * into i;
 else
   -- Gift requests do not subscribe the visitor to marketing or change existing subscription choices.
   insert into public.email_subscribers(email,status,locale,source,consent_version,newsletter_requested,pending_marketing,pending_reward,reward_opt_in)
    values(p_email,'unsubscribed',p_locale,'home','shake-request-v1',false,false,false,false)
    on conflict(email) do nothing;
   insert into public.shake_invites(campaign_id,email,locale,rules,coupon_days,invite_expires_at,request_type)
    values(c.id,p_email,p_locale,c.rules,c.coupon_days,now()+make_interval(days=>c.invite_days),'public')
    returning * into i;
 end if;
 select * into strict s from public.email_subscribers where email=p_email;
 insert into public.shake_public_send_events default values;
 out:=jsonb_build_array(jsonb_build_object('token',i.token,'campaign_id',i.campaign_id,'email',i.email,'locale',i.locale,'unsubscribe_token',s.unsubscribe_token,'invite_expires_at',i.invite_expires_at,'attempts',i.attempts,'request_type',i.request_type));
 return jsonb_build_object('active',true,'rows',out);
end $$;
revoke all on function public.shake_public_available(),public.shake_public_request(text,text) from public,anon,authenticated;
grant execute on function public.shake_public_available(),public.shake_public_request(text,text) to service_role;
