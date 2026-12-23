import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Page Not Found | The Pun House" };

export default function NotFound() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-20 text-center">
      <p className="text-7xl" aria-hidden="true">🥜</p>
      <h1 className="mt-4 text-4xl md:text-5xl font-bold text-grape" style={{ fontFamily: "var(--font-display)" }}>
        Well, this is nuts.
      </h1>
      <p className="mt-4 text-lg">We couldn&apos;t find that page. It may have moved, or the link has a typo.</p>
      <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
        <Link href="/shop" className="btn-fun bg-gradient-to-r from-bubblegum to-grape text-white rounded-full px-6 py-3 font-bold">Shop all puns</Link>
        <Link href="/" className="btn-fun bg-white border-2 border-gray-200 rounded-full px-6 py-3 font-bold">Back home</Link>
      </div>
    </div>
  );
}
