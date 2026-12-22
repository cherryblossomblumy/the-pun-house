"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const links=[["/admin","Products"],["/admin/orders","Orders"],["/admin/messages","Messages"],["/admin/availability-requests","Notify me"],["/admin/email-signups","Email signups"]];

export function AdminNav() {
  const path=usePathname();
  if (path==="/admin/login") return null;
  return <nav aria-label="Admin menu" className="border-b border-grape/20 bg-white px-3 py-3">
    <ul className="mx-auto grid max-w-6xl grid-cols-2 gap-2 sm:flex sm:justify-center">
      {links.map(([href,label])=>{
        const active=href==="/admin"?path==="/admin"||path.startsWith("/admin/products"):path.startsWith(href);
        return <li key={href} className={href==="/admin/email-signups"?"col-span-2":""}><Link href={href} aria-current={active?"page":undefined} className={`block rounded-full border border-grape px-4 py-2 text-center text-sm font-bold ${active?"bg-grape text-white":"text-grape"}`}>{label}</Link></li>;
      })}
    </ul>
  </nav>;
}
