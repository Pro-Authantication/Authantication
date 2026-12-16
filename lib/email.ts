import {Resend} from "resend";
function esc(s:string){return s.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]??c));}
export async function sendVerificationEmail(to:string,code:string,name:string){
 const key=process.env.RESEND_API_KEY,from=process.env.EMAIL_FROM;if(!key||!from)throw new Error("Email provider not configured");
 const resend=new Resend(key);
 const {error}=await resend.emails.send({from,to,subject:"Your Authantication verification code",text:"Hi "+name+", your verification code is "+code+". It expires in 5 minutes. Never share it.",html:"<div style='font-family:Arial,sans-serif;max-width:520px;margin:auto;padding:32px;color:#172033'><h1>Verify your email</h1><p>Hi "+esc(name)+", use this one-time code:</p><div style='font-size:32px;font-weight:700;letter-spacing:10px;padding:20px;background:#f2f4f8;border-radius:12px;text-align:center'>"+code+"</div><p>This code expires in five minutes. Never share it.</p></div>"});
 if(error)throw new Error("Email delivery failed");
}