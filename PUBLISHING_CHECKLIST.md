# Google Play publishing checklist: Akadah Compass

## Accounts & setup
- [ ] Google Play Console developer account (one-time $25). New personal accounts must run a **closed test with at least 12 testers for 14 days** before production access.
- [ ] Expo account, then `eas init` (sets `EAS_PROJECT_ID`) and `eas credentials` (lets EAS manage the upload keystore — back it up).
- [ ] Final package name confirmed (`ng.akadah.compass`). It cannot change after the first upload.

## Environment & backend
- [ ] EAS environment variables set for `preview` and `production`: `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY`, `EXPO_PUBLIC_PAYSTACK_PUBLIC_KEY` (**live** pk for production).
- [ ] Production Supabase project: migrations applied, seed loaded, `compass` schema exposed.
- [ ] Supabase secrets: **live** `PAYSTACK_SECRET_KEY`, `ANTHROPIC_API_KEY`. Edge Functions deployed and webhook URL set in Paystack live mode.
- [ ] Paystack business verified (KYC/CAC docs) so live payments work. Do one real ₦1,000 payment end-to-end, and test the webhook by killing the app mid-payment.
- [ ] Supabase Auth: custom SMTP (to avoid default email rate limits), branded email templates, SMS provider for phone OTP, rate limits reviewed.
- [ ] Supabase on a paid plan (to avoid free-tier pausing), with backups / point-in-time recovery enabled.

## Content & data accuracy
- [ ] **All placeholder cut-off marks replaced or clearly labelled.** Set `is_verified = true` only for confirmed figures.
- [ ] Admission calendar dates confirmed against JAMB announcements.
- [ ] JAMB subject combinations and O'level requirements checked against the current JAMB brochure.
- [ ] Demo mentors replaced with real, vetted mentors (background checks, since minors are involved). Booking confirmation/payment flow agreed.
- [ ] Salary ranges reviewed; real career video URLs added.
- [ ] School sales email in `app/plans.tsx` (`SALES_EMAIL`) replaced.

## Legal & policy (the app is used by minors, so this matters)
- [ ] Privacy policy hosted at a public URL and linked in the store listing and the app. It should cover the data collected, Supabase/Paystack/AI-provider processing, retention and deletion.
- [ ] Nigeria Data Protection Act 2023 (NDPA) compliance: lawful basis and parental consent for under-18s, plus a data protection contact.
- [ ] **Account deletion:** the in-app flow is built (Profile → Delete my account). Before launch: replace the placeholder email in `docs/delete-account.html`, host it (e.g. GitHub Pages from `/docs`), and enter that URL in Play Console → App content → Data deletion. Someone must monitor that inbox and process requests within 7 days.
- [ ] Terms of use, including the disclaimer that admission predictions and AI advice are guidance, not guarantees.
- [ ] Play **Families / target audience**: declare ages (13–17, plus adults for parents). If you target under-13s, the Families Policy applies (no non-certified ad SDKs, etc.).
- [ ] **Data safety form**: name, email, phone, state, class and quiz answers (app functionality), purchase history (Paystack), messages (AI chat). Data is encrypted in transit and users can request deletion.
- [ ] Content rating questionnaire (IARC).
- [ ] Payments: Paystack is for digital features, and Google Play's billing policy generally requires Play Billing for in-app digital subscriptions. **Review the Payments policy before launch.** You may need Google Play Billing for Premium on Android, or to sell plans only through the web or schools.

## Quality
- [ ] Test the preview APK on a small, low-end Android device (≈5", 2–3 GB RAM, Android 10+) and a large phone. Check font scaling at 1.3× and above, and dark mode.
- [ ] TalkBack pass: every button labelled, focus order sensible, touch targets ≥ 44px.
- [ ] Offline: airplane-mode test on each tab (banner shows, retry buttons work).
- [ ] Crash/error reporting added (e.g. Sentry via `sentry-expo`).
- [ ] Notifications: permission prompt timing is sensible, and reminders fire on Android 13+ and 14+.

## Store listing
- [ ] App name, short description (80 chars), full description (4000 chars).
- [ ] 512×512 icon (export from `assets/images/icon.png`), 1024×500 feature graphic.
- [ ] At least 2 phone screenshots (ideally 4–8: quiz, results, checker, career detail, parent dashboard).
- [ ] Category: Education. Contact email, website, privacy policy URL.
- [ ] Release notes.

## Release
- [ ] `eas build --profile production --platform android` produces an AAB (`autoIncrement` bumps the versionCode).
- [ ] Upload to the **Internal testing** track (`eas submit -p android --profile production` with a Play service-account key), then Closed testing, then Production.
- [ ] Staged rollout (e.g. 20%), with crashes and reviews monitored.
