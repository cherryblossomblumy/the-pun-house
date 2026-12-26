import {auth} from "@/auth";
import {db} from "@/db";
import {newsletterSignups,punOfDaySignups} from "@/db/schema";
import {desc} from "drizzle-orm";
import {redirect} from "next/navigation";

export const dynamic="force-dynamic";
export const metadata={title:"Email signups | The Pun House Admin",robots:{index:false,follow:false}};
export default async function EmailSignups(){
  if (!(await auth())?.user) redirect("/admin/login");
  const rows=await db.select().from(newsletterSignups).orderBy(desc(newsletterSignups.id)).limit(500);
  const puns=await db.select().from(punOfDaySignups).orderBy(desc(punOfDaySignups.id)).limit(500);
  return <section className="mx-auto max-w-5xl p-5 md:p-10">
    <h1 className="text-3xl font-bold">Email signups ({rows.length})</h1>
    <p className="mt-2">From the &quot;Get Punny Updates&quot; box. This site has not emailed them.</p>
    <ul className="mt-5 grid gap-3">{rows.map(row=><li key={row.id} className="rounded-xl border bg-white p-4"><p className="break-all">{row.email}</p><time dateTime={row.signedUpAt.toISOString()}>{new Intl.DateTimeFormat('en-US',{dateStyle:'medium',timeStyle:'short',timeZone:'America/New_York'}).format(row.signedUpAt)} ET</time></li>)}</ul>
    {rows.length===0&&<p className="mt-5">No signups yet.</p>}
    <h2 className="mt-10 text-2xl font-bold">Pun of the day ({puns.length})</h2>
    <p className="mt-2">Nothing is sent to this list yet.</p>
    <ul className="mt-5 grid gap-3">{puns.map(row=><li key={row.id} className="break-all rounded-xl border bg-white p-4">{row.email}</li>)}</ul>
  </section>;
}
