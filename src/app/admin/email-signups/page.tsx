import {auth} from "@/auth";
import {db} from "@/db";
import {availabilityRequests,newsletterSignups,products,punOfDaySignups} from "@/db/schema";
import {desc,eq} from "drizzle-orm";
import {redirect} from "next/navigation";

export const dynamic="force-dynamic";
export const metadata={title:"Email list | The Pun House Admin",robots:{index:false,follow:false}};
// One list of every address, tagged with what each person asked for.
export default async function EmailSignups(){
  if (!(await auth())?.user) redirect("/admin/login");
  const [puns,news,waiting]=await Promise.all([
    db.select().from(punOfDaySignups).orderBy(desc(punOfDaySignups.id)).limit(1000),
    db.select().from(newsletterSignups).orderBy(desc(newsletterSignups.id)).limit(1000),
    db.select({email:availabilityRequests.email,product:products.name,date:availabilityRequests.requestedAt}).from(availabilityRequests)
      .innerJoin(products,eq(availabilityRequests.productId,products.id)).orderBy(desc(availabilityRequests.id)).limit(1000),
  ]);
  const people=new Map<string,{tags:Set<string>,latest:Date}>();
  const add=(email:string,tag:string,date:Date)=>{
    const person=people.get(email)??{tags:new Set<string>(),latest:date};
    person.tags.add(tag); if(date>person.latest) person.latest=date; people.set(email,person);
  };
  puns.forEach(r=>add(r.email,r.unsubscribedAt?"Unsubscribed from puns":"Daily puns",r.signedUpAt));
  news.forEach(r=>add(r.email,"Punny Updates box",r.signedUpAt));
  waiting.forEach(r=>add(r.email,`Notify me: ${r.product}`,r.date));
  const rows=[...people].sort((a,b)=>b[1].latest.getTime()-a[1].latest.getTime());
  return <section className="mx-auto max-w-5xl p-5 md:p-10">
    <h1 className="text-3xl font-bold">Email list ({rows.length})</h1>
    <p className="mt-2">Daily puns go only to addresses tagged &quot;Daily puns&quot;. Notify me addresses were promised an alert about that item only.</p>
    <ul className="mt-5 grid gap-3">{rows.map(([email,p])=><li key={email} className="rounded-xl border bg-white p-4">
      <p className="break-all font-bold">{email}</p>
      <p className="mt-2 flex flex-wrap gap-2">{[...p.tags].map(t=><span key={t} className="rounded-full border border-grape px-3 py-1 text-xs font-bold text-grape">{t}</span>)}</p>
      <time className="mt-2 block text-sm" dateTime={p.latest.toISOString()}>{new Intl.DateTimeFormat('en-US',{dateStyle:'medium',timeStyle:'short',timeZone:'America/New_York'}).format(p.latest)} ET</time>
    </li>)}</ul>
    {rows.length===0&&<p className="mt-5">No signups yet.</p>}
  </section>;
}
