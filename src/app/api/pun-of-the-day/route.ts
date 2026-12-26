import { randomBytes } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { punOfDaySignups } from "@/db/schema";
import { eq, gte, sql } from "drizzle-orm";
import { sendWelcome } from "@/lib/pun-email";

// Saves a pun-of-the-day signup, then sends the welcome email once.
const headers={"Cache-Control":"no-store"};
const result=(status:number,error?:string,emailed=false)=>NextResponse.json(error?{error}:{saved:true,emailed},{status,headers});
export async function POST(request:NextRequest) {
  let originHost="";
  try { originHost=new URL(request.headers.get("origin")??"").host; } catch {}
  if (!originHost || originHost!==request.headers.get("host")) return result(403,"Please sign up from our site.");
  if (!request.headers.get("content-type")?.startsWith("application/json")) return result(415,"Please sign up from our site.");
  if (Number(request.headers.get("content-length")??0)>2048) return result(413,"Enter a valid email address.");
  let data: unknown;
  try {data=await request.json();}catch{return result(400,"Please try again.");}
  if (!data || typeof data!=="object") return result(400,"Enter an email address.");
  const {email:raw, website}=data as Record<string,unknown>;
  const email=typeof raw==="string"?raw.trim().toLowerCase():"";
  if (email.length>254 || !/^[^\s@<>]+@[^\s@<>.]+(?:\.[^\s@<>.]+)+$/.test(email) || (website!==undefined && website!=="" && website!==null))
    return result(400,"Enter a valid email address.");
  let row:{id:number,token:string}|undefined;
  try {
    const [recent]=await db.select({n:sql<number>`count(*)::int`}).from(punOfDaySignups)
      .where(gte(punOfDaySignups.signedUpAt,new Date(Date.now()-60000)));
    if (recent.n>=20) return result(429,"Too many signups right now. Try again in a minute.");
    // A new address, or one that unsubscribed and came back. Anyone already on the list gets nothing extra.
    [row]=await db.insert(punOfDaySignups).values({email,token:randomBytes(20).toString("hex")})
      .onConflictDoUpdate({target:punOfDaySignups.email,set:{unsubscribedAt:null},setWhere:sql`${punOfDaySignups.unsubscribedAt} IS NOT NULL`})
      .returning({id:punOfDaySignups.id,token:punOfDaySignups.token});
  } catch { return result(503,"We couldn’t save your signup. Please try again."); }
  if (!row) return result(200);
  const emailed=await sendWelcome(email,row.token,new Date().toISOString().slice(0,10));
  if (emailed) await db.update(punOfDaySignups).set({welcomeSentAt:new Date()}).where(eq(punOfDaySignups.id,row.id)).catch(()=>{});
  return result(200,undefined,emailed);
}
