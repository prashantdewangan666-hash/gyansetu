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

## Read-only database security audit

Before enabling public use, open Supabase Dashboard > SQL Editor and run the following read-only checks. They inspect RLS status and existing policies; they do not change data or permissions.

```sql
-- 1) Check whether the project's application tables have RLS enabled.
select n.nspname as schema_name, c.relname as table_name,
       c.relrowsecurity as rls_enabled, c.relforcerowsecurity as rls_forced
from pg_class c
join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public'
  and c.relkind = 'r'
  and c.relname in (
    'profiles', 'subjects', 'exams', 'study_materials', 'tests',
    'test_questions', 'questions', 'test_attempts', 'bookmarks'
  )
order by c.relname;

-- 2) List policies currently attached to those tables.
select schemaname, tablename, policyname, permissive, roles,
       cmd, qual, with_check
from pg_policies
where schemaname = 'public'
  and tablename in (
    'profiles', 'subjects', 'exams', 'study_materials', 'tests',
    'test_questions', 'questions', 'test_attempts', 'bookmarks'
  )
order by tablename, policyname;

-- 3) Check Storage policies (material uploads use the study-materials bucket).
select schemaname, tablename, policyname, roles, cmd, qual, with_check
from pg_policies
where schemaname = 'storage' and tablename = 'objects'
order by policyname;
```

**Important:** This audit is intentionally read-only. Do not enable broad `anon` or `authenticated` write access to make errors disappear. Admin-only inserts/updates and private student records must be enforced by RLS policies, not just by JavaScript checks. The online test page currently fetches `correct_answer` in the browser; do not use real/high-stakes exams until answer delivery and scoring are moved behind a trusted server-side function and the schema/policies are verified.

## Recent implementation pass

The current frontend includes:
- Supabase email/password signup and login, plus a phone OTP flow on the homepage (SMS provider setup is still required).
- Student dashboard links for Study Material, PYQ, and Online Tests, with available test-result summaries.
- PYQ exam, subject, and year filters populated from published database records instead of a fixed list.
- Admin identity re-checks before uploading Study Material, saving PYQ drafts, and publishing drafts.
- Online Test questions are fetched without `correct_answer` or `explanation`; the browser no longer calculates or displays a score.
- Mobile-friendly layouts and safer handling of external material/source links.

## Recent Supabase backend hardening

A database migration named `secure_gyansetu_backend_and_test_scoring` was applied to the connected GYANSETU Supabase project. It:
- Restricts legacy notification, mock-test, PDF, and contact-message management to Admins.
- Restricts `study-pdfs` Storage uploads/deletes to Admins.
- Removes direct student writes to online-test attempts, submitted answers, and legacy quiz results.
- Restricts ordinary question SELECT grants so answer keys are not delivered by normal client queries.
- Adds `get_pyq_answer` for published PYQ answer reveal and `submit_test_attempt` for trusted server-side scoring and result persistence.
- Revokes direct RPC execution on privileged signup-trigger and RLS event-trigger functions.

The GitHub online test now calls `submit_test_attempt`; PYQ answer reveal calls `get_pyq_answer`. Database migration application was confirmed, but end-to-end browser testing with a real student account and populated tests has not yet been performed.

## Items that still require Supabase project-owner access

These cannot be completed or honestly verified from the public GitHub repository alone:
1. Run the read-only SQL audit above and review RLS policies for every listed table and the Storage bucket.
2. Confirm the actual table columns and relationships match the frontend queries.
3. Configure Email confirmation, password-reset redirect URLs, and the SMS provider for India.
4. Create a trusted server-side scoring function (for example, a Supabase Postgres RPC) that accepts a test ID and submitted choices, reads answer keys privately, calculates marks, and writes the authenticated student's attempt. Do not grant browser clients access to answer keys.
5. Test signup, login, OTP, admin upload, PYQ publish, and student test flows on the deployed HTTPS site.

Until the server-side scoring function and RLS policies are in place, Online Tests are practice-only: the page counts selected answers locally and explicitly does not claim a verified score or save an attempt.
