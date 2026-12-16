"use client";

import {useEffect,useState} from "react";
import Link from "next/link";
import {useRouter} from "next/navigation";
import {createClient} from "@/lib/supabase/client";
import PasswordField from "@/app/components/PasswordField";
import GoogleSignInButton from "@/app/components/GoogleSignInButton";

export default function LoginPage(){
  const[email,setEmail]=useState("");
  const[password,setPassword]=useState("");
  const[busy,setBusy]=useState(false);
  const[error,setError]=useState("");
  const router=useRouter();

  useEffect(()=>{
    const params=new URLSearchParams(window.location.search);
    if(params.get("error")==="google_callback_failed")setError("Google sign-in could not be completed. Please try again.");
    if(params.get("error")==="google_callback_missing_code")setError("Google did not return a sign-in code. Please try again.");
  },[]);

  async function submit(event:React.FormEvent<HTMLFormElement>){
    event.preventDefault();setBusy(true);setError("");
    try{
      const supabase=createClient();
      const{error:authError}=await supabase.auth.signInWithPassword({email:email.trim().toLowerCase(),password});
      if(authError)throw authError;
      const next=new URLSearchParams(window.location.search).get("next")||"/dashboard";
      router.replace(next.startsWith("/")&&!next.startsWith("//")?next:"/dashboard");
    }catch(err){
      setError(err instanceof Error?err.message:"Unable to sign in.");
    }finally{setBusy(false);}
  }

  return <main className="auth-shell">
    <section className="brand-panel">
      <Link className="brand-mark" href="/">◈ Authantication</Link>
      <div className="brand-copy">
        <div className="eyebrow light">Welcome back</div>
        <h1>Your identity, in one place.</h1>
        <p>Sign in once and securely access services connected to Authantication.</p>
      </div>
      <div className="brand-foot">Secure account access.</div>
    </section>
    <section className="form-panel">
      <div className="auth-card">
        <div className="eyebrow">Account access</div>
        <h2>Sign in</h2>
        <p className="subcopy">Use the email address and password linked to your account.</p>
        <form onSubmit={submit}>
          <label className="field"><span>Email address</span><input required type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com"/></label>
          <PasswordField label="Password" id="login-password" value={password} onChange={setPassword} autoComplete="current-password" placeholder="Your password" minLength={1}/>
          {error&&<div className="notice error" role="alert">{error}</div>}
          <button className="primary" disabled={busy}>{busy?"Signing in…":"Sign in"}</button>
        </form>
        <div className="auth-links"><Link href="/forgot-password">Forgot password?</Link></div>
        <div className="auth-divider"><span>or</span></div>
        <GoogleSignInButton/>
        <div className="auth-links">New to Authantication? <Link href="/register">Create account</Link></div>
      </div>
    </section>
  </main>;
}