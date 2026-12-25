
-- Shake & Win: separate promotional coupons, one server-side draw per invitation.
alter table public.store_coupons
 drop constraint store_coupons_kind_check,
 drop constraint store_coupons_percentage_check,
 drop constraint store_coupons_check;
alter table public.store_coupons
 add constraint store_coupons_kind_check check(kind in ('welcome','referral','shake')),
 add constraint store_coupons_percentage_check check((kind in ('welcome','referral') and percentage=10) or (kind='shake' and percentage between 1 and 50)),
 add constraint store_coupons_check check((kind in ('welcome','shake') and reward_for_email is null) or (kind='referral' and reward_for_email is not null and reward_for_email<>email));

create function public.shake_rules_valid(p_rules jsonb)
returns boolean language plpgsql immutable security invoker set search_path=public as $$
declare entry jsonb; pct integer; weight integer; seen integer[]:='{}'; total integer:=0;
begin
 if jsonb_typeof(p_rules) is distinct from 'array' then return false; end if;
 if jsonb_array_length(p_rules) not between 1 and 8 then return false; end if;
 for entry in select value from jsonb_array_elements(p_rules) loop
   if jsonb_typeof(entry) is distinct from 'object' or jsonb_typeof(entry->'percentage') is distinct from 'number' or jsonb_typeof(entry->'weight') is distinct from 'number' then return false;end if;
   if (entry->>'percentage') !~ '^[0-9]{1,2}$' or (entry->>'weight') !~ '^[0-9]{1,3}$' then return false;end if;
   pct:=(entry->>'percentage')::integer;weight:=(entry->>'weight')::integer;
   if pct not between 1 and 50 or weight not between 1 and 100 or pct=any(seen) then return false;end if;
   seen:=array_append(seen,pct);total:=total+weight;
 end loop;
 return total=100;
end $$;

create table public.shake_campaigns(
 id uuid primary key default gen_random_uuid(),
 name text not null check(length(btrim(name)) between 1 and 100),
 status text not null default 'draft' check(status in ('draft','active','paused')),
 auto_send boolean not null default false,
 rules jsonb not null default '[{"percentage":5,"weight":60},{"percentage":10,"weight":30},{"percentage":15,"weight":10}]'::jsonb check(public.shake_rules_valid(rules)),
 coupon_days integer not null default 30 check(coupon_days between 1 and 90),
 invite_days integer not null default 30 check(invite_days between 1 and 90),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create unique index shake_one_active_campaign on public.shake_campaigns((status)) where status='active';

create table public.shake_invites(
 token uuid primary key default gen_random_uuid(),
 campaign_id uuid not null references public.shake_campaigns(id) on delete restrict,
 email text not null references public.email_subscribers(email) on delete cascade,
 locale text not null check(locale in ('en','tr','ar')),
 rules jsonb not null check(public.shake_rules_valid(rules)),
 coupon_days integer not null check(coupon_days between 1 and 90),
 invite_expires_at timestamptz not null,
 send_status text not null default 'sending' check(send_status in ('sending','sent','failed','uncertain','skipped')),
 attempts integer not null default 1 check(attempts between 1 and 3),
 reserved_at timestamptz not null default now(),
 sent_at timestamptz,
 provider_id text,
 coupon_code text unique references public.store_coupons(code) on delete restrict,
 claimed_at timestamptz,
 unique(campaign_id,email)
);
create index shake_invites_email_idx on public.shake_invites(email);
create index shake_invites_campaign_status_idx on public.shake_invites(campaign_id,send_status);
alter table public.shake_campaigns enable row level security;
alter table public.shake_invites enable row level security;
revoke all on public.shake_campaigns,public.shake_invites from public,anon,authenticated;
grant select,insert,update on public.shake_campaigns,public.shake_invites to service_role;
revoke all on function public.shake_rules_valid(jsonb) from public,anon,authenticated;
grant execute on function public.shake_rules_valid(jsonb) to service_role;

insert into public.shake_campaigns(name) values ('Shake & Win — Launch');

create function public.shake_campaign_dashboard()
returns jsonb language plpgsql security invoker set search_path=public as $$
declare out jsonb;
begin
 select coalesce(jsonb_agg(to_jsonb(c)||jsonb_build_object(
  'eligible',(select count(*) from public.email_subscribers s where s.status='confirmed' and s.newsletter_requested and s.confirmed_at is not null),
  'remaining',(select count(*) from public.email_subscribers s where s.status='confirmed' and s.newsletter_requested and s.confirmed_at is not null and not exists(select 1 from public.shake_invites i where i.campaign_id=c.id and i.email=s.email)),
  'sent',(select count(*) from public.shake_invites i where i.campaign_id=c.id and i.send_status='sent'),
  'failed',(select count(*) from public.shake_invites i where i.campaign_id=c.id and i.send_status='failed'),
  'retryable',(select count(*) from public.shake_invites i join public.email_subscribers s on s.email=i.email where i.campaign_id=c.id and i.send_status='failed' and i.attempts<3 and i.invite_expires_at>now() and s.status='confirmed' and s.newsletter_requested and s.confirmed_at is not null),
  'uncertain',(select count(*) from public.shake_invites i where i.campaign_id=c.id and i.send_status in ('sending','uncertain')),
  'won',(select count(*) from public.shake_invites i where i.campaign_id=c.id and i.coupon_code is not null),
  'used',(select count(*) from public.shake_invites i join public.store_coupons sc on sc.code=i.coupon_code where i.campaign_id=c.id and sc.claimed_order_id is not null)
 ) order by c.created_at desc),'[]'::jsonb) into out from public.shake_campaigns c;
 return out;
end $$;

create function public.shake_reserve_invites(p_campaign uuid,p_email text,p_limit integer,p_auto boolean,p_retry boolean)
returns jsonb language plpgsql security invoker set search_path=public as $$
declare c public.shake_campaigns%rowtype; out jsonb; batch integer:=greatest(1,least(coalesce(p_limit,1),20));
begin
 if p_auto then
   if p_email is null or p_retry then return '[]'::jsonb;end if;
   select * into c from public.shake_campaigns where status='active' and auto_send for update;
 else
   select * into c from public.shake_campaigns where id=p_campaign and status='active' for update;
 end if;
 if not found then return '[]'::jsonb;end if;
 if p_retry then
   with targets as (
     select i.token from public.shake_invites i join public.email_subscribers s on s.email=i.email
     where i.campaign_id=c.id and i.send_status='failed' and i.attempts<3 and i.invite_expires_at>now() and s.status='confirmed' and s.newsletter_requested and s.confirmed_at is not null
     order by i.reserved_at limit batch for update of i
   ), reserved as (
     update public.shake_invites i set send_status='sending',attempts=i.attempts+1,reserved_at=now()
     from targets t where i.token=t.token returning i.*
   )
   select coalesce(jsonb_agg(jsonb_build_object('token',i.token,'campaign_id',i.campaign_id,'email',i.email,'locale',i.locale,'unsubscribe_token',s.unsubscribe_token,'invite_expires_at',i.invite_expires_at,'attempts',i.attempts)),'[]'::jsonb) into out
   from reserved i join public.email_subscribers s on s.email=i.email;
 else
   with targets as (
     select s.email,s.locale from public.email_subscribers s
     where s.status='confirmed' and s.newsletter_requested and s.confirmed_at is not null and (p_email is null or s.email=p_email)
     and not exists(select 1 from public.shake_invites i where i.campaign_id=c.id and i.email=s.email)
     order by s.confirmed_at,s.email limit batch
   ), reserved as (
     insert into public.shake_invites(campaign_id,email,locale,rules,coupon_days,invite_expires_at)
     select c.id,t.email,case when t.locale in ('en','tr','ar') then t.locale else 'en' end,c.rules,c.coupon_days,now()+make_interval(days=>c.invite_days) from targets t
     on conflict(campaign_id,email) do nothing returning *
   )
   select coalesce(jsonb_agg(jsonb_build_object('token',i.token,'campaign_id',i.campaign_id,'email',i.email,'locale',i.locale,'unsubscribe_token',s.unsubscribe_token,'invite_expires_at',i.invite_expires_at,'attempts',i.attempts)),'[]'::jsonb) into out
   from reserved i join public.email_subscribers s on s.email=i.email;
 end if;
 return out;
end $$;

create function public.shake_gift(p_token uuid,p_open boolean)
returns jsonb language plpgsql security invoker set search_path=public as $$
declare i public.shake_invites%rowtype; c public.store_coupons%rowtype; v jsonb; target integer; cumulative integer:=0; chosen integer;
begin
 select * into i from public.shake_invites where token=p_token for update;
 if not found then return null;end if;
 if i.coupon_code is not null then
   select * into c from public.store_coupons where code=i.coupon_code;
   if not found then return null;end if;
   return jsonb_build_object('state','won','locale',i.locale,'percentage',c.percentage,'coupon_code',c.code,'expires_at',c.expires_at,'claimed',c.claimed_order_id is not null);
 end if;
 if i.invite_expires_at<=now() then return jsonb_build_object('state','expired','locale',i.locale);end if;
 if not p_open then return jsonb_build_object('state','ready','locale',i.locale,'invite_expires_at',i.invite_expires_at,'coupon_days',i.coupon_days);end if;
 target:=floor(random()*100)::integer+1;
 for v in select value from jsonb_array_elements(i.rules) loop
   cumulative:=cumulative+(v->>'weight')::integer;
   if target<=cumulative then chosen:=(v->>'percentage')::integer;exit;end if;
 end loop;
 if chosen is null then raise exception 'Invalid prize configuration';end if;
 insert into public.store_coupons(email,kind,percentage,expires_at) values(i.email,'shake',chosen,now()+make_interval(days=>i.coupon_days)) returning * into c;
 update public.shake_invites set coupon_code=c.code,claimed_at=now() where token=i.token;
 return jsonb_build_object('state','won','locale',i.locale,'percentage',c.percentage,'coupon_code',c.code,'expires_at',c.expires_at,'claimed',false);
end $$;

revoke all on function public.shake_campaign_dashboard(),public.shake_reserve_invites(uuid,text,integer,boolean,boolean),public.shake_gift(uuid,boolean) from public,anon,authenticated;
grant execute on function public.shake_campaign_dashboard(),public.shake_reserve_invites(uuid,text,integer,boolean,boolean),public.shake_gift(uuid,boolean) to service_role;
