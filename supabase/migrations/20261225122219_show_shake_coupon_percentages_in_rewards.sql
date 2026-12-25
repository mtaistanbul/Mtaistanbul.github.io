create or replace function public.newsletter_rewards_choices(p_token uuid)
returns jsonb language plpgsql security invoker set search_path=public as $$
declare s public.email_subscribers%rowtype; c jsonb;
begin
 select * into s from public.email_subscribers where rewards_token=p_token and reward_opt_in and confirmed_at is not null;
 if not found then return null; end if;
 select coalesce(jsonb_agg(jsonb_build_object('code',code,'kind',kind,'percentage',percentage,'expires_at',expires_at,'claimed',claimed_order_id is not null) order by issued_at desc),'[]'::jsonb)
 into c from public.store_coupons where email=s.email;
 return jsonb_build_object('invite_token',s.invite_token,'coupons',c);
end $$;
