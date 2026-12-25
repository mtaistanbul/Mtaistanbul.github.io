-- Manual resends reuse the original token, discount outcome and expiry.
-- Public requests and automatic/bulk retries retain their existing three-attempt cap.
alter table public.shake_invites drop constraint shake_invites_attempts_check;
alter table public.shake_invites add constraint shake_invites_attempts_check check (attempts >= 1);

-- Manual one-recipient reservation. Only the server-side service role may call this.
-- Existing newsletter consent is never changed. For other addresses the administrator
-- must attest that this recipient requested a gift; this is a gift-only invitation.
create or replace function public.shake_admin_reserve_one(p_campaign uuid,p_email text,p_locale text,p_customer_requested boolean)
returns jsonb language plpgsql security invoker set search_path=public as $$
declare c public.shake_campaigns%rowtype; s public.email_subscribers%rowtype; i public.shake_invites%rowtype; subscribed boolean; chosen_locale text; resent boolean:=false;
begin
 if p_email is null or p_email<>lower(btrim(p_email)) or length(p_email) not between 5 and 254 or p_email !~ '^[^[:space:]@<>]+@[^[:space:]@<>]+\.[^[:space:]@<>]+$'
 or p_locale is null or p_locale not in ('auto','en','tr','ar') then
   return jsonb_build_object('reason','invalid','rows','[]'::jsonb);
 end if;
 -- Serialize with public gift requests using their existing lock order.
 perform pg_advisory_xact_lock(73192453);
 select * into c from public.shake_campaigns where id=p_campaign and status='active' for update;
 if not found then return jsonb_build_object('reason','inactive','rows','[]'::jsonb); end if;
 select * into i from public.shake_invites where campaign_id=c.id and email=p_email for update;
 resent:=found;
 if resent then
   if i.send_status in ('sending','uncertain') and i.reserved_at>now()-interval '5 minutes' then
     return jsonb_build_object('reason','busy','send_status',i.send_status,'rows','[]'::jsonb);
   end if;
   if (i.coupon_code is null and i.invite_expires_at<=now())
      or (i.coupon_code is not null and not exists(select 1 from public.store_coupons sc where sc.code=i.coupon_code and sc.expires_at>now())) then
     return jsonb_build_object('reason','expired','rows','[]'::jsonb);
   end if;
 end if;
 select * into s from public.email_subscribers where email=p_email;
 subscribed:=coalesce(s.status='confirmed' and s.newsletter_requested and s.confirmed_at is not null,false);
 if not subscribed and p_customer_requested is distinct from true then
   return jsonb_build_object('reason','request_required','rows','[]'::jsonb);
 end if;
 chosen_locale:=case when p_locale in ('en','tr','ar') then p_locale when s.locale in ('en','tr','ar') then s.locale else 'en' end;
 if s.email is null then
   insert into public.email_subscribers(email,status,locale,source,consent_version,newsletter_requested,pending_marketing,pending_reward,reward_opt_in)
   values(p_email,'unsubscribed',chosen_locale,'home','shake-request-v1',false,false,false,false)
   on conflict(email) do nothing;
   select * into strict s from public.email_subscribers where email=p_email;
 end if;
 if resent then
   -- Only an explicit single-recipient action reaches here. Keep the same coupon and original validity.
   update public.shake_invites set locale=chosen_locale,request_type=case when subscribed then 'subscriber' else 'public' end,
     send_status='sending',attempts=attempts+1,reserved_at=now()
   where token=i.token returning * into i;
 else
   insert into public.shake_invites(campaign_id,email,locale,rules,coupon_days,invite_expires_at,request_type)
   values(c.id,p_email,chosen_locale,c.rules,c.coupon_days,now()+make_interval(days=>c.invite_days),case when subscribed then 'subscriber' else 'public' end)
   on conflict(campaign_id,email) do nothing returning * into i;
   if i.token is null then return jsonb_build_object('reason','busy','rows','[]'::jsonb); end if;
 end if;
 return jsonb_build_object('reason','reserved','resent',resent,'rows',jsonb_build_array(jsonb_build_object(
  'token',i.token,'campaign_id',i.campaign_id,'email',i.email,'locale',i.locale,
  'unsubscribe_token',s.unsubscribe_token,'invite_expires_at',i.invite_expires_at,'attempts',i.attempts,'request_type',i.request_type)));
end $$;
revoke all on function public.shake_admin_reserve_one(uuid,text,text,boolean) from public,anon,authenticated;
grant execute on function public.shake_admin_reserve_one(uuid,text,text,boolean) to service_role;
