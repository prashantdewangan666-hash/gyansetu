# GYANSETU
GYANSETU - Gyan Se Safalta Tak

## Authentication: Supabase

The homepage, student login, dashboard, and admin panel use the same Supabase Auth project. The homepage no longer initializes Firebase.

### Email and password
1. In Supabase Dashboard, open Authentication > Sign-in / Providers and enable Email.
2. Choose whether email confirmation is required.
3. Open [Authentication > URL Configuration](https://supabase.com/dashboard/project/wxbwqjvhosjjdigyhmxa/auth/url-configuration).
4. Set **Site URL** to `https://prashantdewangan666-hash.github.io/gyansetu/`.
5. Add this exact **Redirect URL**: `https://prashantdewangan666-hash.github.io/gyansetu/student.html` (used by password reset).

### Email delivery and OTP

- Student signup uses Supabase email confirmation with a 6-digit OTP; password reset uses the same email delivery service.
- Supabase's built-in email sender is for testing only: it sends only to authorized team addresses and is limited to 2 emails per hour for the whole project. Repeated testing can trigger `Email rate exceeded`.
- Before public signup, configure a custom SMTP provider in Supabase Authentication > SMTP Settings. Custom SMTP is supported on the Free plan, but the email provider may have its own verification, sender, and sending limits.
- Do not disable email confirmation as a workaround; that would allow accounts to be created without proving ownership of the email address.
- A personal Gmail SMTP setup is only an experimental fallback, not a guaranteed production mail service. It requires Google 2-Step Verification and an App Password, and the sender must be an address Gmail permits. Never put SMTP passwords, App Passwords, service-role keys, or provider API keys in this repository or in chat.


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
- A public Current Affairs and Learning Videos page (`resources.html`), linked from the homepage and student dashboard. Admins can save these entries as drafts and publish or unpublish them from the Admin panel.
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

The GitHub online test now calls `submit_test_attempt`; PYQ answer reveal calls `get_pyq_answer`. Current database inventory (verified by a live count query): 3 profiles, 33 exams, 6 subjects, 88 chapters, 1 study material, 67 questions, and 1 test containing 5 questions. Current Affairs and Videos tables are ready but currently have no entries. Database changes and RPC permissions were verified. End-to-end browser testing with a real student account has not yet been performed.

The repository contains `.github/workflows/deploy-pages.yml` for GitHub Pages deployment and `.github/workflows/validate.yml` for required-page and inline-JavaScript checks. The repository owner selected GitHub Actions as the Pages source, and the latest recorded Pages deployment completed successfully. Website URL: https://prashantdewangan666-hash.github.io/gyansetu/.

## Remaining release checks

1. Configure Email confirmation and password-reset redirect URLs for the final HTTPS website.
2. Configure a supported SMS provider and allow India if phone OTP is required. Supabase cannot send phone OTP until the project owner supplies the provider credentials in the dashboard.
3. Test signup, login, password reset, OTP, Admin upload, PYQ answer reveal, and test scoring using real accounts on the deployed HTTPS website.
4. Recheck the deployed Pages website after each release; the current deployment workflow has completed successfully.
5. Review the remaining Auth Security Advisor warning for leaked-password protection. This Supabase organization is currently on the Free plan; Supabase documents leaked-password protection as Pro plan and above, so it cannot be enabled on the current plan.

The database Security Advisor no longer reports exposed `SECURITY DEFINER` functions in the public API schema. The remaining warning is leaked-password protection being disabled. The current online test is a practice test, not a proctored/high-stakes exam.

### Student progress and saved materials

- Student Dashboard shows the latest completed test attempts, test names, dates, saved published materials, and a performance summary (average and best percentage) when the test's total marks are available.
- Students can save or remove bookmarks directly from the Study Material Library. Bookmarks are scoped to the signed-in student and protected by the `bookmarks` table RLS policy.
- These features are frontend-integrated with Supabase. They still require end-to-end verification with a real student account on the deployed website; automated validation checks HTML structure and JavaScript syntax, not live authentication or database behavior.

## December 16 release hardening

- Corrected the live portal's Supabase publishable-key typo so public exam alerts, current affairs, PDFs, and CBT cards can load from the configured project.
- Corrected the /admin/ route's relative portal.js path.
- Changed the homepage Login / Signup action to open the real Supabase student authentication page instead of the older device-only local profile prompt.
- The homepage's published CBT cards now use the protected tests / test_questions model and link directly to the secure test page. The older JSON-based mock_tests runner is no longer used for public CBT cards.
- Added get_test_attempt_review(p_attempt_id): the private implementation checks that the signed-in user owns a completed attempt; the public API wrapper is SECURITY INVOKER and executable only by authenticated users. This lets a student view their own answer explanations without granting direct SELECT access to answer-key columns.
- Updated the service-worker cache version and offline shell to include the main student pages, admin tools, manifest, and app icons.

The GitHub Actions frontend validation and GitHub Pages deployment completed successfully for the previous release commit. A real student-account end-to-end login/test submission still requires a browser session with that account.
