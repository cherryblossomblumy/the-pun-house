"use client";

import { useState } from "react";
import { AddToCartButton } from "./AddToCartButton";
import { unitPrice, type ProductOptions } from "@/lib/options";

// comingSoon: choices can be browsed, nothing can be added to the cart.
export function BuyOptions({ productId, price, options, comingSoon }: { productId: number; price: string; options: ProductOptions; comingSoon?: boolean }) {
  const [size, setSize] = useState(options.sizes.length === 1 ? options.sizes[0].name : "");
  const [color, setColor] = useState(options.colors.length === 1 ? options.colors[0].name : "");
  const missing = [options.colors.length && !color ? "color" : "", options.sizes.length && !size ? "size" : ""].filter(Boolean);

  const chip = (on: boolean) =>
    `min-h-11 min-w-12 rounded-xl border-2 px-4 py-2 text-sm font-bold ${on ? "border-grape bg-grape text-white" : "border-gray-300 bg-white text-retro-dark hover:border-grape"}`;

  const pickColor = (name: string, image?: string) => {
    setColor(name);
    if (image) window.dispatchEvent(new CustomEvent("pun:photo", { detail: image }));
  };

  return (
    <div className="mb-6 space-y-4">
      {options.colors.length > 1 ? (
        <fieldset>
          <legend className="mb-2 font-bold text-retro-dark">Color{color ? `: ${color}` : ""}</legend>
          <div className="flex flex-wrap gap-2">
            {options.colors.map((c) => (
              <button key={c.name} type="button" aria-pressed={color === c.name} onClick={() => pickColor(c.name, c.image)} className={chip(color === c.name)}>
                {c.name}
              </button>
            ))}
          </div>
        </fieldset>
      ) : options.colors.length === 1 ? (
        <p className="font-bold text-retro-dark">Color: {options.colors[0].name}</p>
      ) : null}

      {options.sizes.length > 0 && (
        <fieldset>
          <legend className="mb-2 font-bold text-retro-dark">Size <span className="font-normal text-gray-600">(US women&apos;s letter sizes)</span></legend>
          <div className="flex flex-wrap gap-2">
            {options.sizes.map((s) => (
              <button key={s.name} type="button" aria-pressed={size === s.name} onClick={() => setSize(s.name)} className={chip(size === s.name)}>
                {s.name}{s.extra > 0 ? ` +$${s.extra}` : ""}
              </button>
            ))}
          </div>
        </fieldset>
      )}

      <p aria-live="polite" className="text-2xl font-bold text-grape" style={{ fontFamily: "var(--font-display)" }}>
        ${unitPrice(price, options, size).toFixed(2)}
      </p>

      {!comingSoon && <>
      <AddToCartButton productId={productId} size={size} color={color} blocked={missing.length ? `Pick a ${missing.join(" and ")}` : ""} />
      <p className="text-sm text-gray-600">
        Made to order, so please double-check your size. We can&apos;t take returns for a wrong selection. <a href="/returns" className="underline">Returns &amp; exchanges</a>
      </p>
      </>}
    </div>
  );
}
