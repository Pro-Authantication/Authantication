"use client";

import {useState} from "react";
import Link from "next/link";
import {useRouter} from "next/navigation";
import {createClient} from "@/lib/supabase/client";
import PasswordField from "@/app/components/PasswordField";
import GoogleSignInButton from "@/app/components/GoogleSignInButton";

const PASSWORD_PATTERN="(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[^A-Za-z0-9]).{12,72}";
const PASSWORD_RULES=/^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[^A-Za-z0-9]).{12,72}$/;

export default function RegisterPage(){
  const[name,setName]=useState("");
  const[email,setEmail]=useState("");
  const[password,setPassword]=useState("");
  const[busy,setBusy]=useState(false);
  const[error,setError]=useState("");
  const router=useRouter();

  async function submit(event:React.FormEvent<HTMLFormElement>){
    event.preventDefault();setBusy(true);setError("");
    if(!PASSWORD_RULES.test(password)){
      setError("Password must be 12–72 characters and include an uppercase letter, lowercase letter, number and special character.");
      setBusy(false);return;
    }
    try{
      const supabase=createClient();
      const{data,error:authError}=await supabase.auth.signUp({
        email:email.trim().toLowerCase(),
        password,
        options:{
          data:{full_name:name.trim()},
          emailRedirectTo:window.location.origin+"/auth/confirm?next=/dashboard"
        }
      });
      if(authError)throw authError;
      if(data.session&&data.user){
        const{error:profileError}=await supabase.from("profiles").upsert({user_id:data.user.id,full_name:name.trim()});
        if(profileError)throw profileError;
        router.push("/dashboard");
      }else{
        sessionStorage.setItem("pendingEmail",email.trim().toLowerCase());
        sessionStorage.setItem("pendingName",name.trim());
        router.push("/verify-email");
      }
    }catch(err){
      setError(err instanceof Error?err.message:"Account creation failed. Please try again.");
    }finally{setBusy(false);}
  }

  return <main className="auth-shell">
    <section className="brand-panel">
      <Link className="brand-mark" href="/">◈ Authantication</Link>
      <div className="brand-copy">
        <div className="eyebrow light">One identity, many websites</div>
        <h1>Create your central account.</h1>
        <p>Use one verified identity across websites connected to Authantication.</p>
      </div>
      <div className="brand-foot">Your account stays under your control.</div>
    </section>
    <section className="form-panel">
      <div className="auth-card">
        <div className="eyebrow">Get started</div>
        <h2>Create account</h2>
        <p className="subcopy">We will send a six-digit verification code to your email.</p>
        <form onSubmit={submit}>
          <label className="field"><span>Full name</span><input required minLength={2} maxLength={100} autoComplete="name" value={name} onChange={e=>setName(e.target.value)} placeholder="Your name"/></label>
          <label className="field"><span>Email address</span><input required type="email" maxLength={254} autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com"/></label>
          <PasswordField
            label="Password"
            id="register-password"
            value={password}
            onChange={setPassword}
            autoComplete="new-password"
            placeholder="Create a strong password"
            minLength={12}
            maxLength={72}
            pattern={PASSWORD_PATTERN}
            hint="12–72 characters, with at least 1 uppercase, 1 lowercase, 1 number and 1 special character."
          />
          {error&&<div className="notice error" role="alert">{error}</div>}
          <button className="primary" disabled={busy}>{busy?"Creating account…":"Create account"}</button>
        </form>
        <div className="auth-divider"><span>or</span></div>
        <GoogleSignInButton/>
        <div className="auth-links">Already registered? <Link href="/login">Sign in</Link></div>
        <p className="auth-links"><Link href="/privacy">Read the privacy notice</Link></p>
      </div>
    </section>
  </main>;
}