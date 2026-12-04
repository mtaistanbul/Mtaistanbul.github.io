# MTA Customer Care backend (Supabase)

This backend is prepared but is **not live** until an MTA-owned Supabase project is created and deployed.

## What it provides
- Private case records; direct public table access is disabled by RLS and revoked grants.
- Case reference generated on the server.
- A random private access code shown once to the customer; only its SHA-256 hash is stored.
- A lookup function that returns limited case status information after checking both reference and access code.

## Setup
1. Create a Supabase project owned by MTA Istanbul.
2. Open SQL Editor and run `schema.sql`.
3. In SQL Editor, create the sequence and RPC used for case numbers:

```sql
create sequence if not exists public.customer_case_seq start 1;
create or replace function public.next_customer_case_number()
returns bigint language sql security definer
set search_path = public
as $$ select nextval('public.customer_case_seq'); $$;
revoke all on function public.next_customer_case_number() from public, anon, authenticated;
grant execute on function public.next_customer_case_number() to service_role;
```

4. Install Supabase CLI and link this project, then deploy:
   - `supabase functions deploy create-case`
   - `supabase functions deploy lookup-case`
5. Set Edge Function secrets `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` in Supabase. Never put the service-role key in website JavaScript or GitHub.
6. Configure function invocation permissions and abuse protection/rate limiting before public launch.
7. Add the Supabase project URL and publishable/anon key to the customer-care page; then wire the create-case and lookup-case forms to these functions.
8. Add an authenticated staff-only dashboard for changing statuses, recording decisions and refunds, and sending customer notifications.

## Important launch checklist
- Add verified email notifications (provider and sender domain).
- Add secure evidence upload using a private storage bucket and signed upload URLs; do not make complaint evidence public.
- Add CAPTCHA / bot protection and rate limits.
- Add privacy notice, retention/deletion schedule, access controls and audit trail.
- Have destination-specific consumer terms reviewed before sales launch.
- Test create, lookup, unauthorized access, abuse limits, email delivery and deletion workflows.

This repository intentionally contains no project URL, publishable key, service-role key, customer data or credentials. The case system must not be advertised as active until setup and end-to-end tests are complete.
