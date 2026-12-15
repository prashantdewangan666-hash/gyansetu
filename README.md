# GYANSETU
GYANSETU - Gyan Se Safalta Tak

## Authentication setup: Supabase (Email + Password and Phone OTP)

All GYANSETU pages use the same Supabase project for authentication. The homepage, student login, dashboard, and admin panel use Supabase Auth.

### Email and password
1. In Supabase Authentication > Providers, enable Email.
2. Choose whether email confirmation is required.
3. If confirmation links are used, add the deployed website URL in Authentication > URL Configuration / Redirect URLs.

### Phone OTP
1. In Supabase Authentication > Providers, enable Phone.
2. Configure a supported SMS provider and its credentials in Supabase.
3. Set allowed SMS regions (including India if required) and review SMS rate limits and costs.
4. Test OTP on the deployed HTTPS website.

Phone OTP requires Phone Auth and an SMS provider to be configured in the Supabase dashboard. This repository cannot configure those private project settings automatically.

### Run locally
Serve the files over HTTP(S), not a `file://` URL. For example:
```bash
python -m http.server 8000
```
Then open http://localhost:8000.

### Security notes
- Supabase Auth handles password verification and session management.
- The browser uses only the Supabase publishable key. Never place a service-role key, database password, or other private secret in frontend files.
- Protect tables and Storage with correct Supabase Row Level Security (RLS) policies. Hiding an HTML page is not a security boundary.
- The admin panel checks `profiles.role = 'admin'`; the database must contain the appropriate profile row and RLS policies.
- Review SMS costs, rate limits, and abuse protections before enabling public phone login.

## Project status
The homepage authentication code uses the same Supabase project as the student and admin pages. Email/password and phone OTP flows are wired to Supabase. Phone OTP still requires Phone Auth and an SMS provider to be enabled in Supabase, followed by live-device testing.
