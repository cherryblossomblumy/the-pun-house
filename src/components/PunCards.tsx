"use client";
import Link from "next/link";
import { useState } from "react";
import { Arrow } from "./Icons";

export type HeroCard = { slug: string; name: string; front: string; inside: string };

// A fanned stack of real cards. Tap the top one to open it, "next" shuffles.
export function PunCards({ cards }: { cards: HeroCard[] }) {
  const [top, setTop] = useState(0);
  const [open, setOpen] = useState(false);
  const n = cards.length;
  if (!n) return null;
  const card = cards[top];
  return (
    <div className="mx-auto w-full max-w-[21rem] sm:max-w-md">
      <div className="relative mx-6 aspect-square">
        {cards.map((c, i) => {
          const pos = (i - top + n) % n;
          if (pos > 2) return null;
          const tilt = ["rotate-0", "rotate-6 translate-x-5", "-rotate-6 -translate-x-5"][pos];
          return (
            <div key={c.slug} className={`absolute inset-0 transition-all duration-500 ${tilt}`} style={{ zIndex: 3 - pos, perspective: "1200px" }}>
              <button type="button" tabIndex={pos ? -1 : 0} aria-hidden={pos > 0} onClick={() => setOpen(!open)}
                aria-label={open ? `Close ${c.name}` : `Open ${c.name}`}
                className="relative block h-full w-full cursor-pointer rounded-3xl shadow-xl transition-transform duration-700"
                style={{ transformStyle: "preserve-3d", transform: pos === 0 && open ? "rotateY(180deg)" : "none" }}>
                <img src={c.front} alt={c.name} className="absolute inset-0 h-full w-full rounded-3xl object-cover" style={{ backfaceVisibility: "hidden" }} />
                <img src={c.inside} alt="" className="absolute inset-0 h-full w-full rounded-3xl object-cover" style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }} />
              </button>
            </div>
          );
        })}
      </div>
      <div className="mt-6 flex items-center justify-between gap-3">
        <p className="font-hand text-2xl text-grape">{open ? "that's the inside" : "tap the card to open it"}</p>
        <button type="button" onClick={() => { setOpen(false); setTop((top + 1) % n); }} className="btn-fun inline-flex h-11 items-center gap-2 rounded-full border-2 border-retro-dark px-4 font-bold">
          Next pun <Arrow className="h-5 w-5" />
        </button>
      </div>
      <Link href={`/product/${card.slug}`} className="mt-1 block text-sm font-bold underline underline-offset-4">Shop this card</Link>
    </div>
  );
}
