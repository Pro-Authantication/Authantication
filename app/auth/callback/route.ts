import {NextRequest,NextResponse} from "next/server";
import {createClient} from "@/lib/supabase/server";

export async function GET(request:NextRequest){
  const url=new URL(request.url);
  const code=url.searchParams.get("code");
  const requestedNext=url.searchParams.get("next")||"/dashboard";
  const next=requestedNext.startsWith("/")&&!requestedNext.startsWith("//")?requestedNext:"/dashboard";

  if(!code){
    const failed=new URL("/login",request.url);
    failed.searchParams.set("error","google_callback_missing_code");
    return NextResponse.redirect(failed);
  }

  const supabase=await createClient();
  const{data,error}=await supabase.auth.exchangeCodeForSession(code);
  if(error||!data.user){
    const failed=new URL("/login",request.url);
    failed.searchParams.set("error","google_callback_failed");
    return NextResponse.redirect(failed);
  }

  const fullName=String(
    data.user.user_metadata?.full_name||
    data.user.user_metadata?.name||
    data.user.email?.split("@")[0]||
    "Account holder"
  ).slice(0,100);

  const{error:profileError}=await supabase.from("profiles").upsert({
    user_id:data.user.id,
    full_name:fullName
  });
  if(profileError){
    // Authentication succeeded; profile can be completed from the account dashboard.
    console.error("Profile upsert after Google sign-in failed:",profileError.message);
  }

  return NextResponse.redirect(new URL(next,request.url));
}