# Akadah Compass

Career discovery app for Nigerian secondary school students (SS1–SS3): RIASEC career quiz, career & course explorer with JAMB subject combinations, admission chance checker, admission calendar, mentors, AI career counsellor, PDF report and a parent dashboard.

**Stack:** Expo SDK 58 · TypeScript · Expo Router · Supabase (Postgres + Auth + Edge Functions) · Zustand · Reanimated · Paystack.

## Project structure

```
app/                 Routes (Expo Router)
  (auth)/            Welcome slides, sign up, log in, phone OTP, forgot password
  (tabs)/            Home, Explore, Checker, Mentors, Profile
  quiz/              Quiz, results, history
  career/[slug]      Career detail          mentor/[id]   Mentor profile + booking
  child/[id]         Parent view of a child  calendar, plans, counsellor, report, link-child
components/          UI kit (ui.tsx), PremiumGate, CareerCard, ParentDashboard
constants/           theme.ts (colours, fonts), data.ts (RIASEC names, plans, states, subjects)
hooks/               useTheme, usePlan, useQuery, useNetwork
lib/                 supabase client, api, riasec scoring, admission logic, report, notifications
stores/              auth store (zustand)
types/               Shared TypeScript types
supabase/
  migrations/        Schema, RLS, triggers, RPCs (all in the `compass` schema)
  seed.sql           Quiz questions, careers, courses, universities, placeholder cut-offs, events
  functions/         verify-payment, paystack-webhook, ai-counsellor
```

## Setup

### 1. App
```bash
npm install
cp .env.example .env      # then fill in the values
npx expo start
```
Expo Go can't run every native module used here, so use a development build for full testing:
`npx eas build --profile development --platform android`.

### 2. Supabase
1. Create a project at supabase.com and copy the URL + anon key into `.env`.
2. Run the migrations then the seed, in order — via the SQL editor, or with the CLI:
   ```bash
   supabase link --project-ref <ref>
   supabase db push
   psql "$DATABASE_URL" -f supabase/seed.sql
   ```
3. **Dashboard → Settings → API → Exposed schemas:** make sure `compass` is listed (the migration also sets it).
4. **Auth:** enable Email. For phone OTP, enable the Phone provider and configure an SMS provider (Twilio, Termii via hook, etc.).
5. Make yourself an admin: `update compass.profiles set role = 'admin' where id = '<your user id>';`

### 3. Edge Functions & secrets
```bash
supabase secrets set PAYSTACK_SECRET_KEY=sk_test_xxx ANTHROPIC_API_KEY=sk-ant-xxx
# optional: supabase secrets set AI_MODEL=claude-sonnet-5-5
supabase functions deploy verify-payment
supabase functions deploy ai-counsellor
supabase functions deploy delete-account
supabase functions deploy paystack-webhook --no-verify-jwt
```
Then in Paystack → Settings → API Keys & Webhooks, set the webhook URL to
`https://<ref>.supabase.co/functions/v1/paystack-webhook`.

> The Paystack **secret** key lives only in Supabase secrets. The app only ever has the public key.

## How key features work
- **Matching:** each career has a 3-letter RIASEC code; letters are weighted 3/2/1 against the student's normalised scores (`lib/riasec.ts`).
- **Plans:** `compass.effective_plan()` returns the user's plan; a student linked to a Parent Plus parent gets Premium. A DB trigger stops users from changing their own plan or role.
- **Limits:** Explorer users get 3 career matches, 1 admission check and 3 AI questions. The AI limit is enforced server-side; the match and checker limits are enforced in the app.
- **Account deletion:** Profile → Delete my account calls the `delete-account` Edge Function, which deletes the auth user. That cascades to all personal data. Payment rows are kept but anonymised. The web page for requesting deletion is `docs/delete-account.html`.
- **Parent linking:** the child's 6-character code links straight away. Linking by email creates a pending request that the child approves in Profile.

## ⚠️ Data you must verify before launch
Every cut-off mark in `seed.sql` is a generated **placeholder** (`is_verified = false`, shown with `*` in the app). Admission event dates are estimates. Check JAMB subject combinations against the current JAMB brochure. The seeded mentors are demo entries.

## Builds
See `eas.json` and [PUBLISHING_CHECKLIST.md](PUBLISHING_CHECKLIST.md).
```bash
npx eas env:create --environment production --name EXPO_PUBLIC_SUPABASE_URL --value ...   # repeat per var & environment
npx eas build --profile preview --platform android      # APK for testers
npx eas build --profile production --platform android   # AAB for Play Store
npx eas build --profile production --platform ios
```
