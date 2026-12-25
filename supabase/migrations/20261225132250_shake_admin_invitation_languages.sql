-- The existing reservation RPC still enforces campaign state, eligibility and one invitation per subscriber.
-- This wrapper is available to the authenticated-admin Edge Function's service role only.
create function public.shake_admin_reserve_invites(p_campaign uuid,p_limit integer,p_retry boolean,p_locale text)
returns jsonb
language plpgsql
security invoker
set search_path=public
as $$
declare reserved_rows jsonb; localized_rows jsonb;
begin
 if p_locale is null or p_locale not in ('auto','en','tr','ar') then
   raise exception 'Invalid invitation language' using errcode='22023';
 end if;
 reserved_rows:=public.shake_reserve_invites(p_campaign,null,p_limit,false,p_retry);
 if p_locale='auto' or jsonb_array_length(reserved_rows)=0 then
   return reserved_rows;
 end if;
 -- Save the same locale in the personal invite so its email and opened gift agree.
 update public.shake_invites i set locale=p_locale
 from jsonb_array_elements(reserved_rows) as r(value)
 where i.token=(r.value->>'token')::uuid and i.campaign_id=p_campaign and i.send_status='sending';
 select coalesce(jsonb_agg(jsonb_set(e.value,'{locale}',to_jsonb(p_locale),true) order by e.ordinality),'[]'::jsonb)
 into localized_rows
 from jsonb_array_elements(reserved_rows) with ordinality as e(value,ordinality);
 return localized_rows;
end $$;
revoke all on function public.shake_admin_reserve_invites(uuid,integer,boolean,text) from public,anon,authenticated;
grant execute on function public.shake_admin_reserve_invites(uuid,integer,boolean,text) to service_role;
