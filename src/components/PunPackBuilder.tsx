"use client";

import { useState } from "react";
import Link from "next/link";
import { useCart } from "./CartProvider";
import {
  PUN_PACK_TIERS,
  punPackDiscountPercent,
  punPackQualifies,
} from "@/lib/pun-pack";

interface PackProduct {
  id: number;
  name: string;
  slug: string;
  tagline: string;
  price: string;
  image: string;
  stockCount: number;
  categoryEmoji: string | null;
  categoryName: string;
}

export function PunPackBuilder({ products }: { products: PackProduct[] }) {
  const { addToCart } = useCart();
  const [selected, setSelected] = useState<number[]>([]);
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);

  const toggle = (id: number) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    );
  };

  const selectedProducts = products.filter((p) => selected.includes(p.id));
  const listTotal = selectedProducts.reduce(
    (sum, p) => sum + Number(p.price),
    0
  );
  const qualifies = punPackQualifies(selected.length);
  const discountPercent = punPackDiscountPercent(selected.length);
  const savings = qualifies ? (listTotal * discountPercent) / 100 : 0;
  const packTotal = listTotal - savings;
  // The next tier the shopper can unlock, if any.
  const nextTier = [...PUN_PACK_TIERS]
    .reverse()
    .find((tier) => tier.minItems > selected.length);
  const needed = nextTier ? nextTier.minItems - selected.length : 0;

  const addPack = async () => {
    setAdding(true);
    try {
      for (const id of selected) {
        await addToCart(id);
      }
      setAdded(true);
    } finally {
      setAdding(false);
    }
  };

  return (
    <div>
      {/* Sticky summary bar */}
      <div className="sticky top-20 z-40 bg-white rounded-2xl shadow-lg border-2 border-sunshine px-4 py-3 mb-8 flex flex-wrap items-center justify-between gap-3">
        <div className="font-bold text-retro-dark">
          {qualifies ? (
            <span>
              🎉 {discountPercent}% off unlocked! {selected.length} items —
              you save{" "}
              <span className="text-coral">${savings.toFixed(2)}</span>
              {nextTier &&
                ` · add ${needed} more for ${nextTier.discountPercent}% off`}
            </span>
          ) : (
            <span>
              Pick {needed} more to unlock {nextTier?.discountPercent}% off
              {selected.length > 0 && ` (${selected.length} picked)`}
            </span>
          )}
        </div>

        <div className="flex items-center gap-4">
          {selected.length > 0 && (
            <div className="text-right">
              <div className="text-sm text-gray-400 line-through">
                ${listTotal.toFixed(2)}
              </div>
              <div className="font-bold text-lg text-retro-dark">
                ${packTotal.toFixed(2)}
              </div>
            </div>
          )}

          {added ? (
            <Link
              href="/cart"
              className="btn-fun bg-gradient-to-r from-mint to-sky text-white font-bold px-6 py-3 rounded-full shadow-lg"
              style={{ fontFamily: "var(--font-display)" }}
            >
              ✅ Added! Go to Cart
            </Link>
          ) : (
            <button
              onClick={addPack}
              disabled={!qualifies || adding}
              className="btn-fun bg-gradient-to-r from-bubblegum to-grape text-white font-bold px-6 py-3 rounded-full shadow-lg disabled:opacity-50"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {adding ? "Adding..." : "🎁 Add Pack to Cart"}
            </button>
          )}
        </div>
      </div>

      <p className="text-center text-sm text-gray-400 mb-6">
        The bundle discount is applied automatically at checkout:{" "}
        {[...PUN_PACK_TIERS]
          .reverse()
          .map(
            (tier, i) =>
              `${i > 0 ? ", " : ""}${tier.discountPercent}% off ${
                tier.minItems
              }+ items`
          )
          .join("")}
        .
      </p>

      {/* Product picker grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {products.map((product) => {
          const isPicked = selected.includes(product.id);
          const outOfStock = product.stockCount <= 0;

          return (
            <button
              key={product.id}
              onClick={() => toggle(product.id)}
              disabled={outOfStock}
              className={`product-card bg-white rounded-2xl p-4 text-left shadow-md border-4 transition-all ${
                isPicked
                  ? "border-mint ring-2 ring-mint/40"
                  : "border-transparent hover:border-bubblegum-light"
              } disabled:opacity-50`}
            >
              <div className="relative">
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-36 object-cover rounded-xl mb-3"
                />
                {isPicked && (
                  <span className="absolute top-2 right-2 bg-mint text-white rounded-full w-7 h-7 flex items-center justify-center font-bold shadow">
                    ✓
                  </span>
                )}
              </div>

              <div className="text-xs text-gray-400 mb-1">
                {product.categoryEmoji} {product.categoryName}
              </div>
              <h3
                className="font-bold text-retro-dark leading-tight"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {product.name}
              </h3>
              <p className="text-xs text-gray-500 mt-1 line-clamp-2">
                {product.tagline}
              </p>
              <p className="font-bold text-bubblegum mt-2">
                ${Number(product.price).toFixed(2)}
                {outOfStock && (
                  <span className="ml-2 text-xs text-gray-400">
                    Out of stock
                  </span>
                )}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
