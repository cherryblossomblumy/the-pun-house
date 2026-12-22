import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { availabilityRequests, products } from "@/db/schema";
import { and, eq, gte, isNull, sql } from "drizzle-orm";

const headers={"Cache-Control":"no-store"};
const result=(status:number,error?:string)=>NextResponse.json(error?{error}:{saved:true},{status,headers});
export async function POST(request:NextRequest) {
  let originHost="";
  try { originHost=new URL(request.headers.get("origin")??"").host; } catch {}
  if (!originHost || originHost!==request.headers.get("host")) return result(403,"Please try from the product page.");
  if (!request.headers.get("content-type")?.startsWith("application/json")) return result(415,"Please try from the product page.");
  const reader=request.body?.getReader();
  if (!reader) return result(400,"Enter an email address.");
  const chunks: Uint8Array[]=[]; let length=0;
  try {
    for(;;){ const {done,value}=await reader.read(); if(done) break; length+=value.byteLength;
      if(length>2048){await reader.cancel();return result(413,"Enter a valid email address.");} chunks.push(value); }
  } catch {return result(400,"Please try again.");}
  let data: unknown;
  try {data=JSON.parse(Buffer.concat(chunks).toString("utf8"));}catch{return result(400,"Please try again.");}
  if (!data || typeof data!=="object") return result(400,"Enter an email address.");
  const {slug, email:raw, website, firstName:rawName}=data as Record<string,unknown>;
  const email=typeof raw==="string"?raw.trim().toLowerCase():"";
  const firstName=typeof rawName==="string"?rawName.replace(/\p{C}/gu,"").trim().slice(0,60)||null:null;
  if (typeof slug!=="string" || !/^[a-z0-9-]{1,150}$/.test(slug) || email.length>254 ||
     !/^[^\s@<>]+@[^\s@<>.]+(?:\.[^\s@<>.]+)+$/.test(email) || (website!==undefined && website!==""))
    return result(400,"Enter a valid email address.");
  try {
    const status=await db.transaction(async tx=>{
      const [product]=await tx.select({id:products.id}).from(products)
        .where(and(eq(products.slug,slug),eq(products.published,true),eq(products.notifyOnly,true))).limit(1);
      if (!product) return 404;
      await tx.execute(sql`select pg_advisory_xact_lock(${product.id},19062244)`);
      const [duplicate]=await tx.select({id:availabilityRequests.id}).from(availabilityRequests).where(and(eq(availabilityRequests.productId,product.id),eq(availabilityRequests.email,email))).limit(1);
      if (duplicate) {
        // A repeat request may add a missing name, but never replaces one.
        if (firstName) await tx.update(availabilityRequests).set({firstName}).where(and(eq(availabilityRequests.id,duplicate.id),isNull(availabilityRequests.firstName)));
        return 200;
      }
      const [recent]=await tx.select({n:sql<number>`count(*)::int`}).from(availabilityRequests)
        .where(and(eq(availabilityRequests.productId,product.id),gte(availabilityRequests.requestedAt,new Date(Date.now()-60000))));
      if (recent.n>=60) return 429;
      await tx.insert(availabilityRequests).values({productId:product.id,email,firstName}).onConflictDoNothing();
      return 200;
    });
    return status===200 ? result(200) : status===404 ? result(404,"Availability alerts are not offered for this item.") : result(429,"Too many requests right now. Try again in a minute.");
  } catch { return result(503,"We couldn’t save your request. Please try again."); }
}
