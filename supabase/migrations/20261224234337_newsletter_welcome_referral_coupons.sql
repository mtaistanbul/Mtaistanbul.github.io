alter table public.email_subscribers
 add column invite_token uuid not null default gen_random_uuid() unique,
 add column rewards_token uuid not null default gen_random_uuid() unique,
 add column referred_by text references public.email_subscribers(email) on delete set null,
 add constraint email_subscribers_no_self_referral check(referred_by is null or referred_by<>email);
alter table public.store_orders
 add column coupon_code text,
 add column coupon_discount_usd numeric(14,2) not null default 0 check(coupon_discount_usd>=0);
create table public.store_coupons(
 code text primary key default ('TOG-'||upper(substr(replace(gen_random_uuid()::text,'-',''),1,20))),
 email text not null check(email=lower(btrim(email))),
 kind text not null check(kind in ('welcome','referral')),
 percentage integer not null default 10 check(percentage=10),
 issued_at timestamptz not null default now(),
 expires_at timestamptz not null default (now()+interval '1 month'),
 reward_for_email text,
 source_order_id uuid references public.store_orders(id) on delete set null,
 claimed_order_id uuid references public.store_orders(id) on delete set null,
 claimed_at timestamptz,
 check((kind='welcome' and reward_for_email is null) or (kind='referral' and reward_for_email is not null and reward_for_email<>email)),
 check(expires_at>issued_at)
);
create unique index store_coupons_one_welcome on public.store_coupons(email) where kind='welcome';
create unique index store_coupons_one_reward_per_friend on public.store_coupons(reward_for_email) where kind='referral';
create index store_coupons_email_idx on public.store_coupons(email,issued_at desc);
create index store_coupons_claimed_order_idx on public.store_coupons(claimed_order_id) where claimed_order_id is not null;
create index store_coupons_source_order_idx on public.store_coupons(source_order_id) where source_order_id is not null;
alter table public.store_coupons enable row level security;
revoke all on public.store_coupons from public,anon,authenticated;
grant select(code,email,kind,percentage,issued_at,expires_at,claimed_order_id,claimed_at) on public.store_coupons to authenticated;
grant select,insert,update,delete on public.store_coupons to service_role;
do $policy$
declare admin_id uuid;
begin
 select id into strict admin_id from auth.users where lower(email)='info@turkorientalgifts.com' and email_confirmed_at is not null;
 execute format('create policy "Verified store admin reads coupon records" on public.store_coupons for select to authenticated using ((select auth.uid())=%L::uuid)',admin_id);
end $policy$;
create function public.newsletter_claim_v2(p_email text,p_locale text,p_source text,p_hash text,p_invite uuid)
returns uuid language plpgsql security invoker set search_path=public as $$
declare v_token uuid; v_existing boolean; v_referrer text;
begin
 perform pg_advisory_xact_lock(73192451);
 select exists(select 1 from public.email_subscribers where email=p_email) into v_existing;
 v_token:=public.newsletter_claim(p_email,p_locale,p_source,p_hash);
 if v_token is not null and not v_existing and p_invite is not null and not exists(select 1 from public.store_orders where lower(customer_email)=p_email and payment_status='paid') then
   select email into v_referrer from public.email_subscribers where invite_token=p_invite and status='confirmed' and email<>p_email;
   if v_referrer is not null then update public.email_subscribers set referred_by=v_referrer where email=p_email and referred_by is null; end if;
 end if;
 return v_token;
end $$;
create function public.newsletter_confirm_v2(p_hash text)
returns jsonb language plpgsql security invoker set search_path=public as $$
declare s public.email_subscribers%rowtype; c public.store_coupons%rowtype;
begin
 update public.email_subscribers set status='confirmed',confirmed_at=now(),confirmation_hash=null,confirmation_expires_at=null
 where confirmation_hash=p_hash and status='pending' and confirmation_expires_at>now()
 returning * into s;
 if not found then return null; end if;
 if not exists(select 1 from public.store_orders where lower(customer_email)=s.email and payment_status='paid') then
   insert into public.store_coupons(email,kind) values(s.email,'welcome') on conflict(email) where kind='welcome' do nothing;
 end if;
 select * into c from public.store_coupons where email=s.email and kind='welcome' and claimed_order_id is null and expires_at>now();
 return jsonb_build_object('email',s.email,'locale',s.locale,'invite_token',s.invite_token,'rewards_token',s.rewards_token,'coupon_code',c.code,'expires_at',c.expires_at);
end $$;
create function public.newsletter_rewards_v2(p_token uuid)
returns jsonb language plpgsql security invoker set search_path=public as $$
declare s public.email_subscribers%rowtype; c jsonb;
begin
 select * into s from public.email_subscribers where rewards_token=p_token and (confirmed_at is not null or status='unsubscribed');
 if not found then return null; end if;
 select coalesce(jsonb_agg(jsonb_build_object('code',code,'kind',kind,'expires_at',expires_at,'claimed',claimed_order_id is not null) order by issued_at desc),'[]'::jsonb) into c
 from public.store_coupons where email=s.email;
 return jsonb_build_object('invite_token',case when s.status='confirmed' then s.invite_token else null end,'coupons',c);
end $$;
create function public.claim_coupon_for_order()
returns trigger language plpgsql security invoker set search_path=public as $$
declare coupon public.store_coupons%rowtype; eligible numeric; expected numeric;
begin
 if new.coupon_code is null then
   if new.coupon_discount_usd<>0 then raise exception 'A coupon code is required for this discount.'; end if;
   return new;
 end if;
 select * into coupon from public.store_coupons where code=new.coupon_code for update;
 if not found or coupon.email<>lower(btrim(new.customer_email)) or coupon.expires_at<=now() or coupon.claimed_order_id is not null then
   raise exception 'Coupon is invalid, expired or already reserved.';
 end if;
 if coupon.kind='welcome' and exists(select 1 from public.store_orders where lower(customer_email)=coupon.email and payment_status='paid' and id<>new.id) then
   raise exception 'Welcome coupon is available only for a first purchase.';
 end if;
 select coalesce(sum((v->>'line_total_usd')::numeric),0) into eligible from jsonb_array_elements(new.items) v where v->>'coupon_eligible'='true';
 expected:=round(eligible*coupon.percentage/100,2);
 if expected<=0 or new.coupon_discount_usd<>expected or new.total_usd<>round(new.subtotal_usd+new.shipping_usd-expected,2) then
   raise exception 'Coupon total could not be verified.';
 end if;
 update public.store_coupons set claimed_order_id=new.id,claimed_at=now() where code=coupon.code;
 return new;
end $$;
create trigger store_orders_claim_coupon after insert on public.store_orders for each row execute function public.claim_coupon_for_order();
create function public.reward_referral_after_payment()
returns trigger language plpgsql security invoker set search_path=public as $$
declare friend public.email_subscribers%rowtype;
begin
 if new.order_status='cancelled' and old.order_status<>'cancelled' and new.payment_status<>'paid' then
   update public.store_coupons set claimed_order_id=null,claimed_at=null where claimed_order_id=new.id;
 end if;
 if new.payment_status='paid' and old.payment_status is distinct from 'paid' and new.order_status<>'cancelled' then
   perform pg_advisory_xact_lock(hashtextextended(lower(btrim(new.customer_email)),73192452));
   select * into friend from public.email_subscribers where email=lower(btrim(new.customer_email)) and referred_by is not null and confirmed_at is not null and confirmed_at<=new.created_at;
   if found and not exists(select 1 from public.store_orders where lower(btrim(customer_email))=friend.email and payment_status='paid' and id<>new.id) then
     insert into public.store_coupons(email,kind,reward_for_email,source_order_id)
       values(friend.referred_by,'referral',friend.email,new.id)
       on conflict(reward_for_email) where kind='referral' do nothing;
   end if;
 end if;
 return new;
end $$;
create trigger store_orders_referral_reward after update of payment_status,order_status on public.store_orders for each row execute function public.reward_referral_after_payment();
revoke all on function public.newsletter_claim_v2(text,text,text,text,uuid),public.newsletter_confirm_v2(text),public.newsletter_rewards_v2(uuid),public.claim_coupon_for_order(),public.reward_referral_after_payment() from public,anon,authenticated;
grant execute on function public.newsletter_claim_v2(text,text,text,text,uuid),public.newsletter_confirm_v2(text),public.newsletter_rewards_v2(uuid),public.claim_coupon_for_order(),public.reward_referral_after_payment() to service_role;
