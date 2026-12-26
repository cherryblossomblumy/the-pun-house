import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { punOfDaySignups } from "@/db/schema";
import { eq, sql } from "drizzle-orm";

const page=(body:string,status=200)=>new NextResponse(
  `<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Unsubscribe | The Pun House</title><body style="font-family:Arial,sans-serif;text-align:center;padding:64px 16px;background:#fff7ec;color:#24182f">${body}`,
  {status,headers:{"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-store"}});
const token=(request:NextRequest)=>{const t=request.nextUrl.searchParams.get("t")??"";return /^[a-f0-9]{40}$/.test(t)?t:"";};

// Opening the link only asks. Email scanners follow links, so the change needs the button.
export async function GET(request:NextRequest) {
  if (!token(request)) return page("<h1>That link doesn’t work.</h1><p>Email ruby@thepunhouse.com and we’ll take you off.</p>",400);
  return page(`<h1>Stop the daily puns?</h1><form method="post"><button style="border:0;border-radius:999px;background:#24182f;color:#fff;padding:14px 28px;font-weight:bold;font-size:16px">Unsubscribe</button></form>`);
}
export async function POST(request:NextRequest) {
  const t=token(request);
  if (!t) return page("<h1>That link doesn’t work.</h1>",400);
  await db.update(punOfDaySignups).set({unsubscribedAt:sql`coalesce(${punOfDaySignups.unsubscribedAt}, now() AT TIME ZONE 'UTC')`}).where(eq(punOfDaySignups.token,t));
  return page("<h1>You’re unsubscribed.</h1><p>No more daily puns.</p>");
}
