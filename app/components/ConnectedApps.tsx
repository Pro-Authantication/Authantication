"use client";
import {useEffect,useState} from "react";
import {createClient} from "@/lib/supabase/client";

type Grant={client:{id:string;name:string;uri:string;logo_uri:string};scopes:string[];granted_at:string};

export default function ConnectedApps(){
  const[grants,setGrants]=useState<Grant[]>([]);
  const[loading,setLoading]=useState(true);
  const[error,setError]=useState("");
  const[busy,setBusy]=useState("");

  async function refresh(){
    setLoading(true);setError("");
    try{
      const supabase=createClient();
      const{data,error:grantError}=await supabase.auth.oauth.listGrants();
      if(grantError)throw grantError;
      setGrants((data||[]) as Grant[]);
    }catch(err){
      setError(err instanceof Error?err.message:"Connected applications are unavailable. Enable Supabase OAuth Server to use this section.");
    }finally{setLoading(false);}
  }

  useEffect(()=>{void refresh();},[]);

  async function revoke(clientId:string){
    setBusy(clientId);setError("");
    try{
      const supabase=createClient();
      const{error:revokeError}=await supabase.auth.oauth.revokeGrant({clientId});
      if(revokeError)throw revokeError;
      await refresh();
    }catch(err){
      setError(err instanceof Error?err.message:"Could not revoke this application.");
    }finally{setBusy("");}
  }

  return <section className="dashboard-card apps-card">
    <div className="card-kicker">Access management</div>
    <h2>Connected applications</h2>
    <p className="hint">Review and revoke applications you have authorized to access your account.</p>
    {loading?<p className="hint">Loading applications…</p>:error?<div className="notice">{error}</div>:grants.length===0?<p className="hint">No applications have been authorized yet.</p>:
      <div className="grant-list">{grants.map(grant=><div className="grant-row" key={grant.client.id}>
        <div><strong>{grant.client.name}</strong><p className="hint">{grant.scopes.join(", ")||"Account access"} · Authorized {new Date(grant.granted_at).toLocaleDateString()}</p></div>
        <button className="text-button danger-text" disabled={busy===grant.client.id} onClick={()=>revoke(grant.client.id)}>{busy===grant.client.id?"Revoking…":"Revoke access"}</button>
      </div>)}</div>}
  </section>;
}