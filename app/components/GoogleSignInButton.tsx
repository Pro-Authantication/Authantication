"use client";

import {useState} from "react";
import {createClient} from "@/lib/supabase/client";

export default function GoogleSignInButton(){
  const[busy,setBusy]=useState(false);
  const[error,setError]=useState("");

  async function signIn(){
    setBusy(true);setError("");
    try{
      const params=new URLSearchParams(window.location.search);
      const requestedNext=params.get("next")||"/dashboard";
      const safeNext=requestedNext.startsWith("/")&&!requestedNext.startsWith("//")?requestedNext:"/dashboard";
      const redirectTo=new URL("/auth/callback",window.location.origin);
      redirectTo.searchParams.set("next",safeNext);
      const supabase=createClient();
      const{error:oauthError}=await supabase.auth.signInWithOAuth({
        provider:"google",
        options:{redirectTo:redirectTo.toString(),queryParams:{prompt:"select_account"}}
      });
      if(oauthError)throw oauthError;
    }catch(err){
      setError(err instanceof Error?err.message:"Google sign-in could not be started. Check that Google is enabled in Supabase Auth.");
      setBusy(false);
    }
  }

  return <div className="google-signin-wrap">
    <button className="google-signin" type="button" onClick={signIn} disabled={busy}>
      <svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.6l6.7-6.7C35.6 2.5 30.3.5 24 .5 14.8.5 6.8 5.8 2.9 13.5l7.8 6.1C12.5 13.6 17.7 9.5 24 9.5Z"/><path fill="#4285F4" d="M46.1 24.5c0-1.5-.1-3-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.4-4.7 7l7.5 5.8c4.4-4.1 6.9-10.1 6.9-17.3Z"/><path fill="#FBBC05" d="M10.7 28.4a14.7 14.7 0 0 1 0-8.8l-7.8-6.1a23.5 23.5 0 0 0 0 21l7.8-6.1Z"/><path fill="#34A853" d="M24 47.5c6.3 0 11.6-2.1 15.2-5.7l-7.5-5.8c-2.1 1.4-4.7 2.2-7.7 2.2-6.3 0-11.5-4.1-13.3-9.7l-7.8 6.1C6.8 42.2 14.8 47.5 24 47.5Z"/></svg>
      {busy?"Connecting to Google…":"Continue with Google"}
    </button>
    {error&&<p className="notice error" role="alert">{error}</p>}
  </div>;
}