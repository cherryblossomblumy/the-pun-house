import Link from "next/link";
import { PUN_PACK } from "@/lib/pun-pack";

// Skinny scrolling banner shown at the very top of every page.
// Edit the messages below to change what it says.
const MESSAGES: { text: string; href?: string }[] = [
  {
    text: `🎁 NEW: Build a Pun Pack — any ${PUN_PACK.packSize}+ items, save ${PUN_PACK.discountPercent}%`,
    href: "/pun-pack",
  },
  { text: "🚚 Free shipping on orders $35+" },
  { text: "💌 Punny cards, shirts, posters & more — made to order" },
];

export function AnnouncementBar() {
  // The track holds the messages twice so the -50% slide loops seamlessly.
  const loop = [...MESSAGES, ...MESSAGES, ...MESSAGES, ...MESSAGES];

  return (
    <div className="bg-gradient-to-r from-grape via-bubblegum to-coral text-white overflow-hidden">
      <div className="flex w-max animate-slide-left whitespace-nowrap py-1.5 text-xs sm:text-sm font-bold">
        {loop.map((message, i) =>
          message.href ? (
            <Link
              key={i}
              href={message.href}
              className="mx-8 inline-block underline decoration-white/60 underline-offset-2 hover:decoration-white"
            >
              {message.text}
              <span className="ml-8 text-white/60">✦</span>
            </Link>
          ) : (
            <span key={i} className="mx-8 inline-block">
              {message.text}
              <span className="ml-8 text-white/60">✦</span>
            </span>
          )
        )}
      </div>
    </div>
  );
}
