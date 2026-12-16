import Link from "next/link";

export default function PrivacyPage() {
  return (
    <main className="legal-shell">
      <Link href="/">← Authantication</Link>
      <div className="eyebrow">Privacy and data protection</div>
      <h1>Privacy notice</h1>
      <div className="notice">
        Draft notice. The operator’s legal identity, contact details, processing purposes, vendors and retention periods must be completed and reviewed before real users are onboarded.
      </div>

      <h2>Who is responsible</h2>
      <p>Data Fiduciary: [insert the legal name of the organisation operating Authantication]. Privacy contact and grievance contact: [insert monitored email and contact details].</p>

      <h2>Information processed</h2>
      <p>Depending on the feature used, the platform may process an email address, account identifier, display name, authentication and security events, application authorization grants, consent-choice records and privacy requests. Passwords and OTPs are handled by Supabase Auth and are not stored in the application’s public tables.</p>

      <h2>Purposes</h2>
      <p>Information is used to create and secure accounts, verify email control, authenticate users, provide connected-website sign-in, prevent abuse, manage application access and respond to privacy requests. Each connected website remains responsible for its own processing purposes and notices.</p>

      <h2>Choice and consent</h2>
      <p>Where consent is the applicable basis, it must be specific, informed, unambiguous and withdrawable. Consent records are stored by purpose. Acknowledging this notice is not treated as blanket consent for unrelated processing.</p>

      <h2>Retention and deletion</h2>
      <p>[Specify retention periods for each category and deletion schedules.] Some account, security or legal records may need to be retained where applicable law permits or requires it. Submit a request through the <Link href="/privacy-requests">privacy centre</Link>.</p>

      <h2>Service providers and transfers</h2>
      <p>Supabase provides authentication and database infrastructure. [List other processors, email delivery providers, locations and applicable transfer details.]</p>

      <h2>Your rights and grievances</h2>
      <p>Subject to applicable law, users may request access, correction, erasure, consent withdrawal and grievance redressal. Submit a request through the <Link href="/privacy-requests">privacy centre</Link> or contact [privacy contact].</p>

      <h2>Security</h2>
      <p>We use access controls, row-level security, secure authentication sessions and purpose-limited data collection. Suspected incidents are handled under the applicable incident-response process.</p>

      <p className="hint">This is a technical draft, not legal advice or a compliance certification. Complete and review it for the actual organisation, processing activities and applicable commencement dates before production.</p>
    </main>
  );
}