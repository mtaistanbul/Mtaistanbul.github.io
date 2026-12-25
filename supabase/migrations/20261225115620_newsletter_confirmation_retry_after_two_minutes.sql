CREATE OR REPLACE FUNCTION public.newsletter_claim_choices(p_email text, p_locale text, p_source text, p_hash text, p_marketing boolean, p_reward boolean, p_invite uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO 'public'
AS $function$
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
   if s.last_requested_at>now()-interval '2 minutes' and not (p_reward and not s.reward_opt_in and not s.pending_reward) and not (p_marketing and s.status<>'confirmed' and not s.pending_marketing) then return null; end if;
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
end $function$
;
