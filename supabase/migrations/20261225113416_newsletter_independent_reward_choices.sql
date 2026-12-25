alter table public.email_subscribers
  add column newsletter_requested boolean not null default true,
  add column reward_opt_in boolean not null default false,
  add column pending_marketing boolean not null default true,
  add column pending_reward boolean not null default false;
update public.email_subscribers set pending_marketing=(status='pending' and confirmation_hash is not null);
grant select(newsletter_requested) on public.email_subscribers to authenticated;

create function public.newsletter_claim_choices(p_email text,p_locale text,p_source text,p_hash text,p_marketing boolean,p_reward boolean,p_invite uuid)
returns jsonb language plpgsql security invoker set search_path=public as $$
declare s public.email_subscribers%rowtype; is_existing boolean; n_marketing boolean; n_reward boolean; referrer text;
begin
 if not (coalesce(p_marketing,false) or coalesce(p_reward,false)) then return null; end if;
 perform pg_advisory_xact_lock(73192451);
 if (select count(*) from public.email_subscribers where last_requested_at > now()-interval '10 minutes')>=20 then return null; end if;
 select * into s from public.email_subscribers where email=p_email for update;
 is_existing:=found;
 if is_existing then
   n_marketing:=(p_marketing and s.status<>'confirmed') or (s.confirmation_hash is not null and s.pending_marketing and s.status<>'confirmed');
   n_reward:=(p_reward and not s.reward_opt_in) or (s.confirmation_hash is not null and s.pending_reward);
   if not(n_marketing or n_reward) then return null; end if;
   if s.last_requested_at>now()-interval '24 hours' and not (p_reward and not s.reward_opt_in and not s.pending_reward) and not (p_marketing and s.status<>'confirmed' and not s.pending_marketing) then return null; end if;
   update public.email_subscribers set
     newsletter_requested=newsletter_requested or p_marketing,
     pending_marketing=n_marketing, pending_reward=n_reward,
     status=case when status='confirmed' then status else 'pending' end,
     locale=p_locale,source=p_source,consent_version=case when n_marketing then 'newsletter-v1' else consent_version end,
     consented_at=case when n_marketing then now() else consented_at end,last_requested_at=now(),
     confirmation_hash=p_hash,confirmation_expires_at=now()+interval '48 hours'
     where email=p_email returning * into s;
 else
   if p_reward and p_invite is not null and not exists(select 1 from public.store_orders where lower(btrim(customer_email))=p_email and payment_status='paid') then
     select email into referrer from public.email_subscribers where invite_token=p_invite and reward_opt_in and confirmed_at is not null and email<>p_email;
   end if;
   insert into public.email_subscribers(email,locale,source,newsletter_requested,pending_marketing,pending_reward,consent_version,confirmation_hash,confirmation_expires_at,referred_by)
   values(p_email,p_locale,p_source,p_marketing,p_marketing,p_reward,case when p_marketing then 'newsletter-v1' else 'rewards-v1' end,p_hash,now()+interval '48 hours',referrer) returning * into s;
 end if;
 return jsonb_build_object('unsubscribe_token',s.unsubscribe_token,'marketing',s.pending_marketing,'reward',s.pending_reward);
end $$;
revoke all on function public.newsletter_claim_choices(text,text,text,text,boolean,boolean,uuid) from public,anon,authenticated;
grant execute on function public.newsletter_claim_choices(text,text,text,text,boolean,boolean,uuid) to service_role;

create function public.newsletter_confirm_choices(p_hash text)
returns jsonb language plpgsql security invoker set search_path=public as $$
declare s public.email_subscribers%rowtype; c public.store_coupons%rowtype;
begin
 select * into s from public.email_subscribers where confirmation_hash=p_hash and confirmation_expires_at>now() for update;
 if not found then return null; end if;
 update public.email_subscribers set
   status=case when pending_marketing or status='confirmed' then 'confirmed' else 'unsubscribed' end,
   confirmed_at=case when pending_marketing then now() else coalesce(confirmed_at,now()) end,
   unsubscribed_at=case when pending_marketing or status='confirmed' then null else coalesce(unsubscribed_at,now()) end,
   reward_opt_in=reward_opt_in or pending_reward, pending_reward=false,pending_marketing=false,
   confirmation_hash=null,confirmation_expires_at=null
   where email=s.email returning * into s;
 if s.reward_opt_in and not exists(select 1 from public.store_orders where lower(btrim(customer_email))=s.email and payment_status='paid') then
   insert into public.store_coupons(email,kind) values(s.email,'welcome') on conflict(email) where kind='welcome' do nothing;
 end if;
 select * into c from public.store_coupons where email=s.email and kind='welcome' and claimed_order_id is null and expires_at>now();
 return jsonb_build_object('email',s.email,'locale',s.locale,'newsletter',s.status='confirmed','reward',s.reward_opt_in,
   'invite_token',case when s.reward_opt_in then s.invite_token else null end,
   'rewards_token',case when s.reward_opt_in then s.rewards_token else null end,'coupon_code',c.code,'expires_at',c.expires_at);
end $$;
revoke all on function public.newsletter_confirm_choices(text) from public,anon,authenticated;
grant execute on function public.newsletter_confirm_choices(text) to service_role;

create function public.newsletter_rewards_choices(p_token uuid)
returns jsonb language plpgsql security invoker set search_path=public as $$
declare s public.email_subscribers%rowtype; c jsonb;
begin
 select * into s from public.email_subscribers where rewards_token=p_token and reward_opt_in and confirmed_at is not null;
 if not found then return null; end if;
 select coalesce(jsonb_agg(jsonb_build_object('code',code,'kind',kind,'expires_at',expires_at,'claimed',claimed_order_id is not null) order by issued_at desc),'[]'::jsonb)
 into c from public.store_coupons where email=s.email;
 return jsonb_build_object('invite_token',s.invite_token,'coupons',c);
end $$;
revoke all on function public.newsletter_rewards_choices(uuid) from public,anon,authenticated;
grant execute on function public.newsletter_rewards_choices(uuid) to service_role;