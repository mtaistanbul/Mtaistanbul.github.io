# Turk Oriental Gifts customer accounts and support backend

This Supabase backend is prepared in the repository but is **not live** until an MTA-owned Supabase project is connected, configured and end-to-end tested.

## Target customer journey
1. Customer enters an email address on the customer-care page.
2. Supabase sends a one-time magic link. The customer is not admitted until the email link is verified and a valid session exists.
3. The verified customer submits a support request. The server derives the customer ID and email from the authenticated Supabase session; it never trusts an email typed into the case form.
4. The server creates a private case record and returns a reference number.
5. Customer chooses WhatsApp or email as the preferred contact channel. Opening either app does not count as proof that a message was sent.
6. Customer can later see their own case history after signing in again.

Marketing email consent is separate and optional. Access to support and essential privacy processing must not be conditioned on marketing consent.

## Database setup
1. Create a Supabase project owned by the legal business.
2. Open SQL Editor and run `schema.sql`.
3. Apply `migrations/202612150001_customer_accounts.sql`.
4. The migration creates customer profiles linked to `auth.users`, a consent history table, and a customer ID link on support cases. Existing case records are retained.
5. In Authentication > URL Configuration, set the site URL to `https://turkorientalgifts.com` and add the exact customer sign-in/callback URLs used by the site to the redirect allow list.
6. Configure email delivery with a verified sender domain and suitable SMTP provider before public launch. Set a short-lived one-time magic link flow and test delivery to multiple providers.

## Edge Functions
Deploy:
- `supabase functions deploy create-case`
- `supabase functions deploy lookup-case`

Set server-side secrets in Supabase:
- `SUPABASE_URL`
- `SUPABASE_ANON_KEY` (used server-side only to validate the customer's bearer token)
- `SUPABASE_SERVICE_ROLE_KEY`

Never put the service-role key in website JavaScript, public configuration, or GitHub.

The create-case function must require a valid authenticated Supabase user and a confirmed email. It must derive the customer ID/email from the verified session, not from client-supplied email fields. Keep case writes behind Edge Functions; do not expose direct browser writes to the case table.

## Website configuration
The browser may contain only:
- Supabase project URL
- Supabase publishable/anon key

These values are designed for public clients when Row Level Security is correctly configured. Do not add service-role credentials to the site.

Before the customer-care form is switched to the mandatory sign-in flow, configure the project URL/key, email templates, redirect URLs, and deploy/test the Edge Functions. Keep the existing support routes available until the new flow passes end-to-end tests.

## Staff operations
Create a staff-only dashboard using authenticated staff identities and a server-side allowlist/role check. Staff actions must be audited. Never expose the service-role key to the dashboard browser. Dashboard capabilities should include case search, status changes, internal notes, resolution summaries, and customer notification tracking.

## Privacy, security and launch checklist
- Publish a clear privacy notice and record its version and the essential processing acknowledgement.
- Keep marketing consent separate, optional, and revocable.
- Define retention, deletion and data-subject request procedures under applicable KVKK/GDPR obligations.
- Add CAPTCHA/bot protection, rate limits and abuse monitoring to authentication and case creation.
- Use a private evidence-storage bucket and signed upload URLs if attachments are introduced.
- Restrict staff access and maintain an audit trail.
- Test magic-link delivery, verified-session enforcement, case ownership, unauthorized access, abuse limits, email delivery, deletion workflows and mobile browsers.
- Do not claim a WhatsApp or email message was sent merely because the app was opened.
- Do not advertise the new account/case system as active until setup and end-to-end tests are complete.
