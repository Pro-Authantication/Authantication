import Link from "next/link";

export default function AuthCodeError() {
  return <main className="form-panel"><section className="auth-card"><div className="eyebrow">Verification link</div><h1>That link could not be verified.</h1><p className="subcopy">It may have expired or already been used. Return to sign in or request a new verification email.</p><div className="auth-links"><Link href="/login">Go to sign in</Link></div><div className="auth-links"><Link href="/register">Create an account</Link></div></section></main>;
}