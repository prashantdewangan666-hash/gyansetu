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

**Important:** This audit is intentionally read-only. Do not enable broad `anon` or `authenticated` write access to make errors disappear. Admin-only inserts/updates and private student records must be enforced by RLS policies, not just by JavaScript checks. Online test answer keys are not selected by browser queries. The test page submits answers to a database RPC; trusted implementation functions live in the non-exposed `private` schema. Keep these tests for practice until end-to-end testing is completed.

## Recent implementation pass

The current frontend includes:
- Supabase email/password signup and login, plus a phone OTP flow on the homepage (SMS provider setup is still required).
- Student dashboard links for Study Material, PYQ, and Online Tests, with available test-result summaries.
- PYQ exam, subject, and year filters populated from published database records instead of a fixed list.
- Admin identity re-checks before uploading Study Material, saving PYQ drafts, publishing drafts, and managing Online Tests.
- Admin Test Builder creates tests atomically with selected published questions, per-question marks, duration, negative marking, and optional immediate publishing.
- Online Test questions are fetched without `correct_answer` or `explanation`; the browser no longer calculates or displays a score.
- Mobile-friendly layouts and safer handling of external material/source links.

## Recent Supabase backend hardening

A database migration named `secure_gyansetu_backend_and_test_scoring` was applied to the connected GYANSETU Supabase project. It:
- Restricts legacy notification, mock-test, PDF, and contact-message management to Admins.
- Keeps the active `study-materials` bucket upload, update, delete, and public-read policies Admin-controlled for writes; a separate `study-pdfs` bucket also has Admin-only upload/delete policies.
- Removes direct student writes to online-test attempts, submitted answers, and legacy quiz results.
- Restricts ordinary question SELECT grants so answer keys are not delivered by normal client queries.
- Adds public `SECURITY INVOKER` RPC wrappers for PYQ answer reveal and test submission; their `SECURITY DEFINER` implementations are kept in the non-exposed `private` schema.
- Moves the Admin-check helper into the non-exposed `private` schema and updates RLS policies to use it.
- Allows students to read question text/options for a published test without granting SELECT access to the answer-key columns.
- Revokes direct RPC execution on privileged signup-trigger and RLS event-trigger functions.

The GitHub online test now calls `submit_test_attempt`; PYQ answer reveal calls `get_pyq_answer`. Current database inventory: 2 profiles (1 Admin), 33 exams, 6 subjects, 67 published questions, and 1 published 5-question practice test. Database changes and RPC permissions were verified. End-to-end browser testing with a real student account has not yet been performed.

The repository now contains `.github/workflows/deploy-pages.yml` to deploy the static site to GitHub Pages and `.github/workflows/validate.yml` to check required pages and inline JavaScript syntax. GitHub Pages setup is blocked because the connected GitHub integration cannot enable Pages for the repository; the repository owner must enable Pages once in Settings > Pages and select GitHub Actions. Deployment is not yet confirmed; check the Actions run and the Pages site URL before sharing the website publicly.

## Remaining release checks

1. Configure Email confirmation and password-reset redirect URLs for the final HTTPS website.
2. Configure a supported SMS provider and allow India if phone OTP is required. Supabase cannot send phone OTP until the project owner supplies the provider credentials in the dashboard.
3. Test signup, login, password reset, OTP, Admin upload, PYQ answer reveal, and test scoring using real accounts on the deployed HTTPS website.
4. Check the GitHub Actions Pages deployment run and confirm the final Pages URL.
5. Review the remaining Auth Security Advisor warning for leaked-password protection. Supabase documents this feature as available on Pro and above; availability depends on the project's plan.

The database Security Advisor no longer reports exposed `SECURITY DEFINER` functions in the public API schema. The remaining warning is leaked-password protection being disabled. The current online test is a practice test, not a proctored/high-stakes exam.
