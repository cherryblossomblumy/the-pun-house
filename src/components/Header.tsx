"use client";

import Link from "next/link";
import { useCart } from "./CartProvider";
import { useState } from "react";

export function Header() {
  const { totalItems, showCartNotification } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b-4 border-bubblegum shadow-lg">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 group">
            <span className="text-2xl sm:text-3xl md:text-4xl animate-wiggle inline-block">
              🤣
            </span>
            <span
              className="whitespace-nowrap text-xl sm:text-2xl md:text-3xl font-bold rainbow-text"
              style={{ fontFamily: "var(--font-display)" }}
            >
              The Pun House
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-6">
            <Link
              href="/"
              className="font-semibold text-retro-dark hover:text-bubblegum transition-colors text-lg"
            >
              Home
            </Link>
            <Link
              href="/shop"
              className="font-semibold text-retro-dark hover:text-bubblegum transition-colors text-lg"
            >
              Shop All
            </Link>
            <Link
              href="/shop?category=greeting-cards"
              className="font-semibold text-retro-dark hover:text-bubblegum transition-colors text-lg"
            >
              💌 Cards
            </Link>
            <Link
              href="/shop?category=t-shirts"
              className="font-semibold text-retro-dark hover:text-bubblegum transition-colors text-lg"
            >
              👕 Shirts
            </Link>
            <Link
              href="/shop?category=sweatshirts"
              className="font-semibold text-retro-dark hover:text-bubblegum transition-colors text-lg"
            >
              🧥 Sweatshirts
            </Link>
          </nav>

          {/* Cart + Mobile Menu */}
          <div className="flex items-center gap-4">
            <Link
              href="/cart"
              aria-label={totalItems ? `Cart, ${totalItems} ${totalItems === 1 ? "item" : "items"}` : "Cart"}
              className="relative btn-fun bg-gradient-to-r from-bubblegum to-grape text-white px-3 sm:px-4 py-2 min-h-11 rounded-full font-bold text-lg shadow-lg flex shrink-0 items-center gap-2 whitespace-nowrap"
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" className="h-6 w-6 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round">
                <path d="M2 3h3l2.6 12.4a2 2 0 0 0 2 1.6h7.9a2 2 0 0 0 2-1.5L21.5 8H6" />
                <circle cx="10" cy="20.5" r="1.4" />
                <circle cx="17.5" cy="20.5" r="1.4" />
              </svg>
              <span className="hidden sm:inline">Cart</span>
              {totalItems > 0 && (
                <span aria-hidden="true" className="inline-flex h-6 min-w-6 shrink-0 items-center justify-center rounded-full bg-sunshine px-1.5 text-xs font-bold tabular-nums text-retro-dark">
                  {totalItems > 99 ? "99+" : totalItems}
                </span>
              )}
            </Link>

            <button
              className="lg:hidden text-2xl"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label="Toggle menu"
            >
              {menuOpen ? "✕" : "☰"}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {menuOpen && (
          <div className="lg:hidden bg-white border-t-2 border-bubblegum-light px-4 py-4 space-y-3 animate-slide-up">
            <Link
              href="/"
              className="block font-semibold text-lg text-retro-dark hover:text-bubblegum"
              onClick={() => setMenuOpen(false)}
            >
              🏠 Home
            </Link>
            <Link
              href="/shop"
              className="block font-semibold text-lg text-retro-dark hover:text-bubblegum"
              onClick={() => setMenuOpen(false)}
            >
              🛍️ Shop All
            </Link>
            <Link
              href="/shop?category=greeting-cards"
              className="block font-semibold text-lg text-retro-dark hover:text-bubblegum"
              onClick={() => setMenuOpen(false)}
            >
              💌 Greeting Cards
            </Link>
            <Link
              href="/shop?category=t-shirts"
              className="block font-semibold text-lg text-retro-dark hover:text-bubblegum"
              onClick={() => setMenuOpen(false)}
            >
              👕 T-Shirts
            </Link>
            <Link
              href="/shop?category=sweatshirts"
              className="block font-semibold text-lg text-retro-dark hover:text-bubblegum"
              onClick={() => setMenuOpen(false)}
            >
              🧥 Sweatshirts
            </Link>
          </div>
        )}
      </header>

      {/* Cart notification toast */}
      {showCartNotification && (
        <div className="fixed top-20 right-4 z-50 bg-gradient-to-r from-mint to-sky text-white px-6 py-3 rounded-2xl shadow-2xl animate-pop-in font-bold text-lg">
          ✅ Added to cart! You&apos;re pun-stoppable! 🎉
        </div>
      )}
    </>
  );
}
