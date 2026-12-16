# Authantication

Central email authentication and identity platform for multiple websites, built with Next.js and Supabase Auth.

## Current architecture

- Supabase Auth owns passwords, email OTP verification, sessions, password reset and user identity.
- Supabase PostgreSQL stores minimal profiles, purpose-specific consent history and privacy requests.
- Supabase OAuth 2.1 / OpenID Connect is the planned single-sign-on protocol for connected websites.
- GitHub Codespaces is the current development environment. Vercel is not required for local testing.

## Requirements

- Node.js 22+
- A Supabase project
- GitHub Codespaces or a local Node.js environment
- An email sender configured in Supabase Auth for testing OTP delivery to non-team recipients

## Run in GitHub Codespaces

1. Open this repository in GitHub Codespaces.
2. Copy .env.example to .env.local.
3. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY using the Supabase project Connect dialog / API settings.
4. Run npm install.
5. Run npm run dev.
6. Open forwarded port 3000 in the Codespaces browser.

Never add service-role or secret API keys to NEXT_PUBLIC variables or commit them to GitHub. The publishable key is designed for browser use; RLS must protect every exposed table.

## Email OTP setup

The registration UI uses Supabase Auth signUp and verifyOtp with the signup OTP type. In Supabase Dashboard:

1. Authentication > Providers: keep Email enabled and Confirm email enabled.
2. Authentication > Email Templates: configure the Confirm signup template to show the six-digit token using {{ .Token }}. The code must be sent to the user, not logged or stored by the application.
3. Add the Codespaces preview URL to Authentication > URL Configuration redirect allow-list if you use the email confirmation link fallback.
4. Configure an SMTP sender / Send Email Hook when external test recipients need to receive messages.

Important email delivery limitation: Supabase's built-in sender is for development and restricts delivery to pre-authorized team addresses. New free-tier projects created on/after 3 June 2026 cannot customize templates while using the built-in sender. A custom email sender is needed for an editable OTP template and external recipients. Provider free tiers have their own quotas and anti-abuse limits; do not assume unlimited free email.


## Numeric email OTP setup

The registration form verifies a six-digit code with Supabase Auth. Supabase currently sends a confirmation link by default. To send a numeric code:

1. Open Supabase Dashboard → Authentication → Email Templates → **Confirm signup**.
2. Set the subject to: Your Authantication verification code.
3. Replace the confirmation-link body with this HTML. Use {{ .Token }}; do not use {{ .ConfirmationURL }} in the Confirm signup template.

<div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;padding:28px;color:#172033">
  <h2>Verify your Authantication account</h2>
  <p>Enter this six-digit code in the verification screen to confirm your email address.</p>
  <div style="margin:24px 0;padding:18px;text-align:center;background:#f1f3ff;border-radius:12px;font-size:32px;font-weight:700;letter-spacing:10px;color:#272a67">{{ .Token }}</div>
  <p style="color:#64748b;font-size:13px">This code is for your account only. Do not share it with anyone. If you did not create this account, ignore this email.</p>
</div>

4. Save the template.
5. Return to /verify-email, wait for the resend countdown and click Resend code. The new email should contain a six-digit number.

The verification page intentionally expects an OTP, not a confirmation-link-only email. If the message still contains a link, the Confirm signup template has not been updated.

Supabase's built-in sender only sends to pre-authorized addresses belonging to the project organisation. It also has rate limits and no delivery SLA. It is suitable for non-production tests with approved team addresses. Configure custom SMTP before sending auth emails to ordinary external users.

## Password requirements

The registration and reset forms validate 12–72 characters, including at least one uppercase letter, one lowercase letter, one number and one special character. The password fields have accessible show/hide controls.

Also enforce this policy server-side in Supabase Dashboard → Authentication → Providers → Email / Password security:
- Minimum password length: 12.
- Require uppercase, lowercase, digits and symbols.

Client-side validation alone can be bypassed by direct API requests. Existing users can still sign in with their existing password; stronger rules apply when creating or changing a password.

## Google sign-in setup

The Continue with Google button and /auth/callback handler are implemented. Google provider credentials must still be configured in Supabase:

1. In Google Cloud Console, create/select a project, configure the OAuth consent screen and create an OAuth Client ID of type Web application.
2. Add this **Authorized redirect URI** in Google Cloud:
   https://dvxkziifzsueaaxlmbia.supabase.co/auth/v1/callback
3. Copy the Google Client ID and Client Secret.
4. In Supabase Dashboard → Authentication → Providers → Google, enable Google and paste both values.
5. In Supabase Dashboard → Authentication → URL Configuration, add the application callback URLs to the redirect allow list:
   - Current Vercel test URL: https://authantication-six.vercel.app/auth/callback
   - GitHub Codespaces: the exact forwarded HTTPS URL for port 3000, ending in /auth/callback.
6. Save and test Continue with Google.

The Google Cloud redirect URI is the Supabase Auth callback, not the application's /auth/callback route. Never commit the Google Client Secret to GitHub or put it in a NEXT_PUBLIC_ variable.

## Runtime and CI

Use Node.js 22 or later. CI checks dependency advisories, ESLint, TypeScript and the production Next.js build.

## OAuth / multiple website SSO setup

The app includes a consent page at /oauth/consent. In Supabase Dashboard:

1. Authentication > OAuth Server: enable OAuth 2.1 server.
2. Set Authorization Path to /oauth/consent.
3. Authentication > OAuth Apps: register each website separately, with its exact callback URL and an appropriate public/confidential client type.
4. Configure an asymmetric JWT signing key before requesting OIDC ID tokens (openid scope).
5. Test with one non-production website before onboarding more sites.

OAuth 2.1 server is currently documented by Supabase as public beta. Register only websites you control. Never put a confidential client secret into a browser application.

## Database and privacy foundation

The migration in supabase/migrations creates:
- profiles: minimal display profile, owner-only RLS.
- consent_records: append-only purpose-specific choice history, owner-only RLS.
- privacy_requests: user-submitted access/correction/erasure/withdrawal/grievance requests, owner-only RLS.

These tables do not replace a complete DPDP compliance programme. The data fiduciary must complete the privacy notice, decide and document applicable lawful grounds and purposes, define retention and grievance processes, and implement a secure administrative process for fulfilling privacy requests. Do not collect date of birth unless there is a defined necessity; requirements for children's data need a separate legal/product review.

## Available pages

- / — platform home
- /register — create account
- /verify-email — enter signup OTP
- /login — password login
- /forgot-password — request reset email
- /reset-password — set a new password after email confirmation
- /dashboard — account and connected-app grants
- /oauth/consent — OAuth 2.1 authorization consent page
- /privacy — draft privacy notice
- /privacy-requests — submit a privacy request

## Security notes

- Passwords, OTPs and sessions are handled by Supabase Auth; the app does not create a second password or OTP store.
- Browser clients use only the publishable key.
- All user-owned tables have RLS and owner-scoped policies.
- Consent history is append-only for users.
- OAuth approvals and revocations are handled by Supabase Auth.
- Validate all deployed URLs and add them to the Auth redirect allow-list.
- Review Supabase security advisors and test the auth flows before using real customers.
