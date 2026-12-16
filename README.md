# Authantication
Email OTP authentication website using Next.js, TypeScript, PostgreSQL, Prisma, Argon2id and Resend.

## Included
- Responsive registration, email verification, login and dashboard
- Six-digit cryptographically generated OTP with five-minute expiry
- HMAC OTP hashes, one-time consumption and five-attempt limit
- Argon2id password hashing and hashed opaque session tokens
- HttpOnly session cookies and baseline security headers
- Login, logout, session inspection and OTP resend APIs

## Setup
1. Use Node.js 20.9+ and PostgreSQL.
2. Run npm install.
3. Copy .env.example to .env and configure DATABASE_URL, RESEND_API_KEY, EMAIL_FROM and OTP_PEPPER.
4. Generate OTP_PEPPER with openssl rand -base64 32.
5. Run npm run db:generate and npm run db:push.
6. Run npm run dev.
Configure Resend with a verified sender domain and SPF/DKIM. Never commit secrets.

## API
POST /api/auth/register — name, email, password
POST /api/auth/verify-email — email, code
POST /api/auth/resend-otp — email
POST /api/auth/login — email, password
GET /api/auth/me — current session
POST /api/auth/logout — revoke session

## Production blockers
The included in-memory rate limiter is development-only and does not work across serverless instances. Replace it with shared Redis/KV rate limiting before launch. Add CSRF/origin validation, monitoring, backups, retention/deletion jobs, account recovery, privacy request workflows, automated tests, dependency scanning and a reviewed Content Security Policy. Complete the privacy notice with the actual data fiduciary identity, purposes, processors, retention periods, privacy contact and applicable rights.

This starter does not itself guarantee compliance with the DPDP Act, 2023 or DPDP Rules, 2025. Confirm commencement dates and applicable obligations and obtain legal review before production use.