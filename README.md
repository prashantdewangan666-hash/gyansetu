# GYANSETU
GYANSETU - Gyan Se Safalta Tak

## Authentication: Supabase

The homepage, student login, dashboard, and admin panel use the same Supabase Auth project. The homepage no longer initializes Firebase.

### Email and password
1. In Supabase Dashboard, open Authentication > Sign-in / Providers and enable Email.
2. Choose whether email confirmation is required.
3. Configure the website URL and allowed redirect URLs under Authentication > URL Configuration.

### Phone OTP
The homepage includes a Supabase phone OTP flow. To make SMS work:
1. Enable Phone authentication in Supabase Authentication settings.
2. Configure a supported SMS provider and credentials.
3. Check SMS region restrictions, rate limits, and costs; allow India if appropriate.
4. Test on the deployed HTTPS website.

Phone OTP cannot send SMS until the Supabase project owner completes the provider setup in the Supabase Dashboard.

### Run locally
Serve files over HTTP(S), not a `file://` URL. For example:
```bash
python -m http.server 8000
```
Then open http://localhost:8000.

### Security
- Supabase Auth handles password verification and session management.
- Frontend code must contain only the Supabase publishable key. Never expose a service-role key, database password, or private secret.
- Apply correct Row Level Security (RLS) policies to database tables and Storage. Hiding an HTML page is not a security boundary.
- The admin panel checks `profiles.role = 'admin'`; the database must contain the appropriate profile row and secure RLS policies.
- Review SMS costs, rate limits, and abuse protections before enabling public phone login.

## Project status
Homepage authentication has been switched from Firebase to Supabase. Email/password and phone OTP calls are wired to the same Supabase project used by the other pages. Phone OTP still needs SMS provider setup and live testing in Supabase.
