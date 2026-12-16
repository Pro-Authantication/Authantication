# Authantication

Central email authentication and identity platform for multiple websites, built with Next.js and Supabase Auth.

## Current architecture

- Supabase Auth owns passwords, email OTP verification, sessions, password reset and user identity.
- Supabase PostgreSQL stores minimal profiles, purpose-specific consent history and privacy requests.
- Supabase OAuth 2.1 / OpenID Connect is the planned single-sign-on protocol for connected websites.
- GitHub Codespaces is the current development environment. Vercel is not required for local testing.

## Requirements

- Node.js 20.9+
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
