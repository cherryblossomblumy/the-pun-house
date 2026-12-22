import {auth} from "@/auth";
import {db} from "@/db";
import {contactMessages} from "@/db/schema";
import {desc} from "drizzle-orm";
import {redirect} from "next/navigation";

export const dynamic="force-dynamic";
export const metadata={title:"Messages | The Pun House Admin",robots:{index:false,follow:false}};
export default async function Messages(){
  if (!(await auth())?.user) redirect("/admin/login");
  const rows=await db.select().from(contactMessages).orderBy(desc(contactMessages.id)).limit(200);
  return <section className="mx-auto max-w-5xl p-5 md:p-10">
    <h1 className="text-3xl font-bold">Messages ({rows.length})</h1>
    <p className="mt-2">Sent through the contact page form. Emails written straight to ruby@thepunhouse.com do not show here.</p>
    <ul className="mt-5 grid gap-3">{rows.map(row=><li key={row.id} className="rounded-xl border bg-white p-4">
      {row.name&&<strong className="block">{row.name}</strong>}
      <a className="break-all underline" href={`mailto:${encodeURIComponent(row.email).replace("%40","@")}`}>{row.email}</a>
      <p className="mt-2 whitespace-pre-wrap break-words">{row.message}</p>
      <time className="mt-2 block text-sm text-gray-500" dateTime={row.receivedAt.toISOString()}>{new Intl.DateTimeFormat('en-US',{dateStyle:'medium',timeStyle:'short',timeZone:'America/New_York'}).format(row.receivedAt)} ET</time>
    </li>)}</ul>
    {rows.length===0&&<p className="mt-5">No messages yet.</p>}
  </section>;
}
