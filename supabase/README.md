# Turk Oriental Gifts customer accounts and support backend

## Live Supabase project

- Project ref: `ymwxaeyhbszurvducnnr`
- Project URL: `https://ymwxaeyhbszurvducnnr.supabase.co`
- Region: Europe Central (Frankfurt)
- The project was created on the Supabase Free plan.
- Database migrations applied: customer case foundation, customer accounts/consents, optimized RLS policies, atomic case/consent creation.
- Edge Functions deployed: `create-case` (JWT required) and `lookup-case` (private case-number + random access-token verification).

## Customer journey

1. Customer enters an email address on `customer-care.html`.
2. Supabase Auth sends a one-time magic link. The redirect is `https://turkorientalgifts.com/customer-care.html`.
3. The page reveals the support form only after a confirmed Supabase session exists.
4. Customer acknowledges the privacy notice (required); marketing consent is separate and optional.
5. The `create-case` Edge Function validates the bearer token with Supabase Auth and derives the customer ID and email from the verified user, never from the form.
6. A server-side Postgres function atomically records the support case and both consent decisions. The browser receives a case reference and a random 192-bit private access code; only its SHA-256 hash is stored.
7. Customer chooses WhatsApp or email. The page opens a prefilled message; the customer must still press Send in the external app.
8. Customer can check a case with the case reference and private access code.

## Remaining production configuration

### Authentication URL allow-list
In Supabase Dashboard > Authentication > URL Configuration:
- Set Site URL to `https://turkorientalgifts.com`.
- Add `https://turkorientalgifts.com/customer-care.html` to Redirect URLs.

### Email delivery (required before public launch)
Hosted Supabase's built-in email service is restricted to addresses belonging to members of the Supabase organization and is rate-limited. It is suitable for owner testing only, not for customer-facing production traffic. Configure a verified custom SMTP sender before enabling customer registrations for the public. This may require a separate email provider account and DNS verification; no paid provider has been enabled or purchased as part of this setup.

### Security and operations still required before broad public launch
- Add CAPTCHA/bot protection and rate limits to Auth and case creation.
- Set retention, deletion and data-subject request procedures under applicable KVKK/GDPR obligations.
- Create a staff-only dashboard with audited status changes and internal notes; never expose service-role credentials to the browser.
- Test magic-link delivery to multiple providers, case creation, case lookup with valid/invalid codes, and mobile browsers.
- Review the customer-facing privacy notice and consent wording with the business's approved legal text.
- Keep the site from claiming that a WhatsApp or email message was sent merely because the external app opened.

## Database and access controls

Tables in `public`:
- `customer_cases`: private case records; RLS enabled; no direct browser access.
- `customer_profiles`: customer email profile; RLS enabled; authenticated user can read only their own row.
- `customer_consents`: privacy and marketing consent history; RLS enabled; authenticated user can read only their own rows.

All case creation is performed through the `create-case` Edge Function and the `create_customer_case` database function. The database function is executable only by `service_role`. The `service_role` key must never appear in website JavaScript, public configuration, or GitHub.

The website contains only the project's public publishable key. The server-side Edge Functions use Supabase-managed environment secrets; no service-role key has been committed to the repository.

## Edge Functions

- `create-case`: requires JWT, validates the confirmed user with Auth, validates required fields and privacy acknowledgement, and records consent separately.
- `lookup-case`: accepts a case number plus a 48-character random access token, hashes it, and returns only the matching case status.

The customer-care page was updated to use these functions. The page is not production-ready for all customers until the Auth redirect allow-list and custom SMTP sender are configured and end-to-end email tests pass.
