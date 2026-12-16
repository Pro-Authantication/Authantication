import {createHash,createHmac,randomBytes,randomInt,timingSafeEqual} from "node:crypto";
export const createOtp=()=>randomInt(0,1000000).toString().padStart(6,"0");
export function hashOtp(code:string,userId:string){const p=process.env.OTP_PEPPER;if(!p)throw new Error("OTP_PEPPER missing");return createHmac("sha256",p).update(userId+":"+code).digest("hex");}
export const hashToken=(token:string)=>createHash("sha256").update(token).digest("hex");
export const createSessionToken=()=>randomBytes(32).toString("base64url");
export function safeEqualHex(a:string,b:string){const x=Buffer.from(a,"hex"),y=Buffer.from(b,"hex");return x.length===y.length&&timingSafeEqual(x,y);}