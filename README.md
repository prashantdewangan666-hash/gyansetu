# GYANSETU
GYANSETU - Gyan Se Safalta Tak

## Authentication setup: Email + Password and Phone OTP

This static HTML site uses Firebase Authentication, so no custom sign-in server is required.

### 1. Create a Firebase project
1. Open https://console.firebase.google.com/ and create a project.
2. Add a Web App and copy its Firebase web configuration.
3. In Authentication > Sign-in method, enable Email/Password and Phone.
4. In Authentication > Settings > Authorized domains, add the domain where this site is hosted. Add localhost for local testing if needed.
5. For phone sign-in, configure the SMS region policy in Firebase Authentication settings. Firebase uses reCAPTCHA to reduce abuse.

### 2. Add your Firebase web config
Open firebase-config.js and replace the placeholder values with the configuration for your Firebase Web App.

The Firebase web config is client-side configuration, not a service-account secret. Never add a service-account JSON file or Admin SDK private key to this repository.

### 3. Run locally
Do not open index.html directly with a file:// URL. Browser ES modules and Firebase Auth require an HTTP(S) origin.

For example, with Python installed:
```bash
python -m http.server 8000
```
Then open http://localhost:8000.

You can also deploy the static files to Firebase Hosting, GitHub Pages, or another HTTPS static host. Add the deployed domain to Firebase Authorized Domains.

### 4. Implemented
- Email/password account creation and sign-in
- Phone sign-in with SMS OTP and reCAPTCHA
- Firebase-managed browser auth persistence
- Login state listener and basic signed-in account panel
- Logout

### 5. Security notes
- Passwords are handled by Firebase Authentication; this app does not store passwords itself.
- Firebase manages the authenticated session and ID-token refresh in its SDK.
- For future trusted-backend requests, obtain a fresh token with auth.currentUser.getIdToken().
- This static frontend only changes the visible UI after sign-in. It does not securely protect private PDFs, paid content, or API data by itself. Enforce authorization in Firestore or Storage Security Rules, or verify Firebase ID tokens on a trusted backend before serving private resources.
- Never put Firebase Admin credentials, service-account keys, private API secrets, or user passwords in frontend code.
- Review Firebase SMS costs and abuse protections before public launch.

## Project status
Authentication code is wired to Firebase, but Firebase project setup and real-device OTP testing must be completed before it works on the live domain.
