"use client";

import { useCart } from "./CartProvider";
import { useState } from "react";

export function AddToCartButton({ productId, size, color, blocked }: { productId: number; size?: string; color?: string; blocked?: string }) {
  const { addToCart } = useCart();
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);
  const [failed, setFailed] = useState(false);

  const handleAdd = async () => {
    setAdding(true);
    const ok = await addToCart(productId, size, color);
    setAdding(false);
    setFailed(!ok);
    if (!ok) return;
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <div className="flex flex-wrap gap-3">
      <button
        onClick={handleAdd}
        disabled={adding || Boolean(blocked)}
        className={`btn-fun flex-1 font-bold text-lg py-4 rounded-2xl shadow-xl transition-all ${
          added
            ? "bg-gradient-to-r from-mint to-sky text-white"
            : "bg-gradient-to-r from-bubblegum to-grape text-white"
        } disabled:opacity-60`}
        style={{ fontFamily: "var(--font-display)" }}
      >
        {adding ? (
          <span className="inline-flex items-center gap-2">
            <span className="animate-spin">🔄</span> Adding...
          </span>
        ) : added ? (
          <span>✅ Added to Cart!</span>
        ) : (
          <span>{blocked || "Add to Cart"}</span>
        )}
      </button>
      {failed && <p role="alert" className="w-full text-sm text-red-800">That didn&apos;t go into your cart. Please try again.</p>}
    </div>
  );
}
