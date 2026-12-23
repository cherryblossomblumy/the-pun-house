"use client";

import { useState } from "react";
import { useCart } from "./CartProvider";

type Card = { id: number; name: string; price: string; image: string };

// "Any 5 cards ship free": five cards already clear the $35 free-shipping line, so there's no extra discount.
export function CardFivePack({ cards }: { cards: Card[] }) {
  const { addToCart } = useCart();
  const [picked, setPicked] = useState<number[]>([]);
  const [state, setState] = useState<"idle" | "adding" | "done" | "failed">("idle");
  const total = cards.filter((c) => picked.includes(c.id)).reduce((sum, c) => sum + Number(c.price), 0);

  const toggle = (id: number) => {
    setState("idle");
    setPicked((now) => (now.includes(id) ? now.filter((x) => x !== id) : now.length < 5 ? [...now, id] : now));
  };

  const addAll = async () => {
    setState("adding");
    const left = [...picked];
    for (const id of picked) {
      if (!(await addToCart(id))) break;
      left.shift();
    }
    setPicked(left);
    setState(left.length ? "failed" : "done");
  };

  return (
    <section id="five-cards" className="bg-sunshine/20 py-10">
      <div className="max-w-7xl mx-auto px-4">
        <h2 className="text-2xl md:text-3xl font-bold text-retro-dark text-center" style={{ fontFamily: "var(--font-display)" }}>Any 5 cards ship free 💌</h2>
        <p className="mt-2 mb-5 text-center text-gray-700">Tap five you like and add them all at once.</p>
        <ul className="flex gap-3 overflow-x-auto pb-3 snap-x">
          {cards.map((card) => {
            const on = picked.includes(card.id);
            return (
              <li key={card.id} className="flex w-32 sm:w-40 shrink-0 snap-start">
                <button type="button" aria-pressed={on} onClick={() => toggle(card.id)} disabled={!on && picked.length === 5}
                  className={`relative flex w-full flex-col justify-start overflow-hidden rounded-2xl border-4 bg-white text-left shadow-md disabled:opacity-50 ${on ? "border-grape" : "border-transparent"}`}>
                  <img src={card.image} alt="" className="aspect-square w-full object-cover" />
                  <span className="block px-2 py-2"><span className="block text-xs font-bold leading-4 text-retro-dark">{card.name}</span></span>
                  {on && <span aria-hidden="true" className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-grape text-sm font-bold text-white">✓</span>}
                </button>
              </li>
            );
          })}
        </ul>
        <div className="mt-3 flex flex-col items-center gap-2">
          <button type="button" onClick={addAll} disabled={picked.length !== 5 || state === "adding"}
            className="btn-fun min-h-12 w-full max-w-sm rounded-2xl bg-gradient-to-r from-bubblegum to-grape px-6 py-3 font-bold text-white shadow-lg disabled:opacity-60">
            {state === "adding" ? "Adding..." : picked.length === 5 ? `Add 5 cards, $${total.toFixed(2)}, free shipping` : `${picked.length} of 5 picked`}
          </button>
          <p role="status" className="text-sm font-semibold text-retro-dark">
            {state === "done" ? <>Five cards are in your <a href="/cart" className="underline">cart</a>.</> : state === "failed" ? "Some cards didn't go into your cart. Please try again." : ""}
          </p>
        </div>
      </div>
    </section>
  );
}
