import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { punOfDaySignups } from "@/db/schema";
import { and, asc, eq, isNull, lt, ne, or } from "drizzle-orm";
import { PUNS, sendDailyPun } from "@/lib/pun-email";

// Runs once a day (vercel.json). Sends each subscriber their next pun.
export const maxDuration=300;
export const dynamic="force-dynamic";
export async function GET(request:NextRequest) {
  const secret=process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization")!==`Bearer ${secret}`) return new NextResponse("Unauthorized",{status:401});
  // Commercial email needs a postal address in the footer, so daily sends wait for one.
  if (!process.env.PUN_MAILING_ADDRESS?.trim()) return NextResponse.json({sent:0,held:"no mailing address set"});
  const day=new Intl.DateTimeFormat("en-CA",{timeZone:"America/New_York"}).format(new Date());
  const notYet=or(isNull(punOfDaySignups.lastSentOn),ne(punOfDaySignups.lastSentOn,day));
  const due=await db.select().from(punOfDaySignups)
    .where(and(isNull(punOfDaySignups.unsubscribedAt),lt(punOfDaySignups.sentCount,PUNS.length),notYet))
    .orderBy(asc(punOfDaySignups.id)).limit(500);
  let sent=0,failed=0;
  for (const person of due) {
    // Claim today first so an overlapping run can't send twice.
    const claimed=await db.update(punOfDaySignups).set({lastSentOn:day,sentCount:person.sentCount+1})
      .where(and(eq(punOfDaySignups.id,person.id),isNull(punOfDaySignups.unsubscribedAt),notYet)).returning({id:punOfDaySignups.id});
    if (!claimed.length) continue;
    if (await sendDailyPun(person.email,person.token,person.sentCount,day)) sent++;
    else { failed++; await db.update(punOfDaySignups).set({lastSentOn:person.lastSentOn,sentCount:person.sentCount}).where(eq(punOfDaySignups.id,person.id)); }
    await new Promise(r=>setTimeout(r,550));
  }
  return NextResponse.json({sent,failed});
}
