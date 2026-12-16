"use client";

import {useEffect,useState} from "react";
import Link from "next/link";
import {useRouter} from "next/navigation";
import {createClient} from "@/lib/supabase/client";

export default function VerifyEmailPage(){
  const[email,setEmail]=useState("");
  const[code,setCode]=useState("");
  const[busy,setBusy]=useState(false);
  const[message,setMessage]=useState("");
  const[error,setError]=useState("");
  const[seconds,setSeconds]=useState(60);
  const router=useRouter();

  useEffect(()=>{setEmail(sessionStorage.getItem("pendingEmail")||"");},[]);
  useEffect(()=>{
    if(seconds<=0)return;
    const timer=window.setTimeout(()=>setSeconds(value=>value-1),1000);
    return()=>window.clearTimeout(timer);
  },[seconds]);

  async function verify(event:React.FormEvent<HTMLFormElement>){
    event.preventDefault();setBusy(true);setError("");setMessage("");
    try{
      const supabase=createClient();
      const{data,error:verifyError}=await supabase.auth.verifyOtp({email,token:code,type:"signup"});
      if(verifyError)throw verifyError;
      if(data.user){
        const name=sessionStorage.getItem("pendingName")||data.user.user_metadata?.full_name||"User";
        const{error:profileError}=await supabase.from("profiles").upsert({user_id:data.user.id,full_name:String(name).slice(0,100)});
        if(profileError)throw profileError;
      }
      sessionStorage.removeItem("pendingEmail");
      sessionStorage.removeItem("pendingName");
      router.replace("/dashboard");
    }catch(err){
      setError(err instanceof Error?err.message:"The code is invalid or expired.");
    }finally{setBusy(false);}
  }

  async function resend(){
    setError("");setMessage("");
    if(!email){setError("Registration email was not found in this browser. Please return to registration and try again.");return;}
    try{
      const supabase=createClient();
      const{error:resendError}=await supabase.auth.resend({type:"signup",email});
      if(resendError)throw resendError;
      setMessage("A fresh six-digit verification code has been requested. Check your inbox and spam folder.");
      setCode("");setSeconds(60);
    }catch(err){
      setError(err instanceof Error?err.message:"Unable to resend the code.");
    }
  }

  return <main className="auth-shell">
    <section className="brand-panel">
      <Link className="brand-mark" href="/">◈ Authantication</Link>
      <div className="brand-copy"><div className="eyebrow light">Email verification</div><h1>Check your inbox.</h1><p>Enter the six-digit one-time code sent to your email. Never share this code with anyone.</p></div>
      <div className="brand-foot">Your verification code is private.</div>
    </section>
    <section className="form-panel">
      <div className="auth-card">
        <div className="eyebrow">Almost there</div>
        <h2>Verify your email</h2>
        <p className="subcopy">Enter the six-digit code sent to <strong>{email||"your email address"}</strong>.</p>
        <form onSubmit={verify}>
          <label className="field"><span>Verification code</span><input className="otp-input" required inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} value={code} onChange={e=>setCode(e.target.value.replace(/\D/g,"").slice(0,6))} placeholder="••••••"/></label>
          {error&&<div className="notice error" role="alert">{error}</div>}
          {message&&<div className="notice" role="status">{message}</div>}
          <button className="primary" disabled={busy||!email||code.length!==6}>{busy?"Verifying…":"Verify and continue"}</button>
        </form>
        <div className="auth-links">{seconds>0?"Resend available in "+seconds+"s":<button className="text-button" onClick={resend}>Resend code</button>}</div>
        <p className="hint">You should receive a six-digit code, not only a confirmation link. If the email still contains a link, update Supabase Auth → Email Templates → Confirm signup to use <code>{"{{ .Token }}"}</code>, save it, then resend.</p>
        <div className="auth-links"><Link href="/register">Back to registration</Link></div>
      </div>
    </section>
  </main>;
}