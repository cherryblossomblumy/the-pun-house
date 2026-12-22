import {auth} from "@/auth";
import {db} from "@/db";
import {availabilityRequests,products} from "@/db/schema";
import {desc,eq} from "drizzle-orm";
import {redirect} from "next/navigation";
import Link from "next/link";

export const dynamic="force-dynamic";
export const metadata={title:"Availability requests | The Pun House Admin",robots:{index:false,follow:false}};
export default async function AvailabilityRequests({searchParams}:{searchParams:Promise<{after?:string}>}){
  if (!(await auth())?.user) redirect("/admin/login");
  const p=await searchParams;
  const rawPage=typeof p.after==="string"&&/^\d{1,4}$/.test(p.after)?Number(p.after):0;
  const rows=await db.select({id:availabilityRequests.id,product:products.name,email:availabilityRequests.email,firstName:availabilityRequests.firstName,date:availabilityRequests.requestedAt})
    .from(availabilityRequests).innerJoin(products,eq(availabilityRequests.productId,products.id)).orderBy(desc(availabilityRequests.id)).limit(51).offset(rawPage*50);
  return <section className="mx-auto max-w-5xl p-5 md:p-10">
    <Link href="/admin" className="underline">Back to shop admin</Link>
    <h1 className="mt-4 text-3xl font-bold">Availability requests</h1>
    <p className="mt-2">One request per item and email. These are not orders. No messages have been sent by this page.</p>
    <ul className="mt-5 grid gap-3">{rows.slice(0,50).map(row=><li key={row.id} className="rounded-xl border bg-white p-4"><strong>{row.product}</strong>{row.firstName&&<p>{row.firstName}</p>}<p className="break-all">{row.email}</p><time dateTime={row.date.toISOString()}>{new Intl.DateTimeFormat('en-US',{dateStyle:'medium',timeStyle:'short',timeZone:'America/New_York'}).format(row.date)} ET</time></li>)}</ul>
    {rows.length===0&&<p className="mt-5">No requests on this page.</p>}
    <div className="flex gap-5 mt-5">{rawPage>0&&<Link className="underline" href={`?after=${rawPage-1}`}>Newer</Link>}{rows.length>50&&<Link className="underline" href={`?after=${rawPage+1}`}>Older</Link>}</div>
  </section>;
}
