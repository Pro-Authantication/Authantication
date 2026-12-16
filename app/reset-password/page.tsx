"use client";

import {useState} from "react";
import Link from "next/link";
import {useRouter} from "next/navigation";
import {createClient} from "@/lib/supabase/client";
import PasswordField from "@/app/components/PasswordField";

const PASSWORD_PATTERN="(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[^A-Za-z0-9\\s]).{12,72}";
const PASSWORD_RULES=/^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[^A-Za-z0-9\\s]).{12,72}$/;

export default function ResetPasswordPage(){
  const[password,setPassword]=useState("");
  const[confirm,setConfirm]=useState("");
  const[busy,setBusy]=useState(false);
  const[error,setError]=useState("");
  const[success,setSuccess]=useState(false);
  const router=useRouter();

  async function submit(event:React.FormEvent<HTMLFormElement>){
    event.preventDefault();setError("");
    if(!PASSWORD_RULES.test(password)){
      setError("Password must be 12–72 characters and include an uppercase letter, lowercase letter, number and special character.");return;
    }
    if(password!==confirm){setError("Passwords do not match.");return;}
    setBusy(true);
    try{
      const supabase=createClient();
      const{data:{user},error:userError}=await supabase.auth.getUser();
      if(userError||!user)throw new Error("The reset link is invalid or expired. Request a new one.");
      const{error:updateError}=await supabase.auth.updateUser({password});
      if(updateError)throw updateError;
      setSuccess(true);window.setTimeout(()=>router.replace("/dashboard"),1200);
    }catch(err){
      setError(err instanceof Error?err.message:"Unable to update the password.");
    }finally{setBusy(false);}
  }

  return <main className="auth-shell">
    <section className="brand-panel">
      <Link className="brand-mark" href="/">◈ Authantication</Link>
      <div className="brand-copy"><div className="eyebrow light">Secure your account</div><h1>Choose a new password.</h1><p>Use a unique password that you do not reuse on another website.</p></div>
    </section>
    <section className="form-panel">
      <div className="auth-card">
        <div className="eyebrow">Password reset</div><h2>Set new password</h2>
        <p className="subcopy">Password must be 12–72 characters and include uppercase, lowercase, a number and a special character.</p>
        <form onSubmit={submit}>
          <PasswordField label="New password" id="reset-password" value={password} onChange={setPassword} autoComplete="new-password" minLength={12} maxLength={72} pattern={PASSWORD_PATTERN} hint="At least 1 uppercase, 1 lowercase, 1 number and 1 special character."/>
          <PasswordField label="Confirm new password" id="confirm-reset-password" value={confirm} onChange={setConfirm} autoComplete="new-password" minLength={12} maxLength={72} pattern={PASSWORD_PATTERN}/>
          {error&&<div className="notice error" role="alert">{error}</div>}
          {success&&<div className="notice" role="status">Password updated. Redirecting to your account…</div>}
          <button className="primary" disabled={busy||success}>{busy?"Updating…":"Update password"}</button>
        </form>
        <div className="auth-links"><Link href="/login">Back to sign in</Link></div>
      </div>
    </section>
  </main>;
}