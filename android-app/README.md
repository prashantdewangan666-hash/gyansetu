# GYANSETU Android app

The Android wrapper uses Capacitor 8 and the existing GYANSETU website files. Capacitor 8 targets Android 16 (API 36), which is the current Google Play target requirement for new Android apps and updates as of August 31, 2026.

## Build an installable APK

1. Open the repository's **Actions** tab.
2. Select **Build GYANSETU Android**.
3. Select **Run workflow**.
4. When the run completes, download the **GYANSETU-Android-APK** artifact and install the APK on an Android phone for testing.

The workflow also runs automatically when website HTML, JavaScript, CSS, or Android wrapper files change.

## Prepare a signed Play Store AAB

Google Play requires a signed Android App Bundle (AAB). Do not commit an upload keystore or its passwords to this public repository.

Create an upload keystore privately, then add these four repository Actions secrets under **Settings → Secrets and variables → Actions**:

- `ANDROID_KEYSTORE_BASE64`: Base64-encoded upload keystore file.
- `ANDROID_KEYSTORE_PASSWORD`: keystore password.
- `ANDROID_KEY_ALIAS`: key alias.
- `ANDROID_KEY_PASSWORD`: key password.

After all four secrets are configured, run **Build GYANSETU Android** again. The workflow will produce a signed AAB and release APK as the **GYANSETU-Play-Store-Release** artifact. Keep the keystore and passwords backed up securely; the same upload key is needed for future app updates.

## App identity

- App name: GYANSETU
- Android application ID: `com.gyansetu.app`
- Website: https://prashantdewangan666-hash.github.io/gyansetu/

## Important release checks

- The debug APK is for device testing, not Play Store publication.
- A Play Console developer account and Google's review/verification are required before public listing. Google currently charges a one-time US$25 registration fee for a full-distribution Play Console account.
- Complete the Play Console app content, privacy policy, data safety, store listing, screenshots, and testing requirements before release.
- Test login, PDF viewing, external links, offline behavior, and student/admin flows on a real Android device before publishing.
