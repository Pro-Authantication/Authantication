import {NextResponse} from "next/server";
export const jsonError=(message:string,status=400)=>NextResponse.json({error:message},{status});
export const normalizeEmail=(email:string)=>email.trim().toLowerCase();
export function isRateLimited(key:string,limit:number,windowMs:number){const g=globalThis as typeof globalThis&{__rate?:Map<string,number[]>};g.__rate??=new Map();const now=Date.now(),recent=(g.__rate.get(key)??[]).filter(t=>now-t<windowMs);if(recent.length>=limit){g.__rate.set(key,recent);return true;}recent.push(now);g.__rate.set(key,recent);return false;}