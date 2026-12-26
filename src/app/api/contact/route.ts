import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";
import { db } from "@/db";
import { contactMessages } from "@/db/schema";
import { eq, gte, sql } from "drizzle-orm";
import { looksLikeBot } from "@/lib/spam";

// Saves the message first, then alerts the shop owner. Nothing goes to the sender.
const headers={"Cache-Control":"no-store"};
const result=(status:number,error?:string)=>NextResponse.json(error?{error}:{saved:true},{status,headers});
export async function POST(request:NextRequest) {
  let originHost="";
  try { originHost=new URL(request.headers.get("origin")??"").host; } catch {}
  if (!originHost || originHost!==request.headers.get("host")) return result(403,"Please send from our contact page.");
  if (!request.headers.get("content-type")?.startsWith("application/json")) return result(415,"Please send from our contact page.");
  if (Number(request.headers.get("content-length")??0)>20000) return result(413,"That message is too long.");
  let data: unknown;
  try {data=await request.json();}catch{return result(400,"Please try again.");}
  if (!data || typeof data!=="object") return result(400,"Please fill in the form.");
  const {name:rawName,email:raw,message:rawMessage,website,elapsed}=data as Record<string,unknown>;
  const email=typeof raw==="string"?raw.trim().toLowerCase():"";
  const name=typeof rawName==="string"?rawName.replace(/\p{C}/gu,"").trim().slice(0,80)||null:null;
  const message=typeof rawMessage==="string"?rawMessage.replace(/\0/g,"").trim():"";
  if (email.length>254 || !/^[^\s@<>]+@[^\s@<>.]+(?:\.[^\s@<>.]+)+$/.test(email) || (website!==undefined && website!=="" && website!==null))
    return result(400,"Enter a valid email address.");
  if (!message || message.length>3000) return result(400,"Write a message of up to 3,000 characters.");
  if (looksLikeBot(name,email,message,elapsed)) return result(400,"That didn’t go through. Write a short sentence and try again, or email ruby@thepunhouse.com.");
  let id:number;
  try {
    const [recent]=await db.select({n:sql<number>`count(*)::int`}).from(contactMessages)
      .where(gte(contactMessages.receivedAt,new Date(Date.now()-60000)));
    if (recent.n>=10) return result(429,"Too many messages right now. Try again in a minute.");
    [{id}]=await db.insert(contactMessages).values({name,email,message}).returning({id:contactMessages.id});
  } catch { return result(503,"We couldn’t save your message. Please try again."); }
  try {
    if (process.env.RESEND_API_KEY && process.env.ADMIN_EMAIL) {
      const {error}=await new Resend(process.env.RESEND_API_KEY).emails.send({
        from:"The Pun House <orders@thepunhouse.com>",
        to:[process.env.ADMIN_EMAIL],
        replyTo:email,
        subject:"New message from your shop's contact page",
        text:`From: ${name??"(no name)"} <${email}>\n\n${message}\n\nAlso saved in your shop admin under Messages.`,
      });
      if (error) console.error("Contact alert failed:",error.name);
      else await db.update(contactMessages).set({emailed:true}).where(eq(contactMessages.id,id));
    }
  } catch (error) { console.error("Contact alert failed:",error instanceof Error?error.name:"unknown"); }
  return result(200);
}
