"use client";

import Link from "next/link";
import { useCart } from "./CartProvider";
import { useState } from "react";
import { Bag, House } from "./Icons";

export function Header() {
  const { totalItems, showCartNotification } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-50 bg-retro-bg/95 backdrop-blur-md border-b border-retro-dark/10">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 group">
            <House className="h-8 w-8 text-bubblegum transition-transform group-hover:-rotate-6" />
            <span
              className="whitespace-nowrap text-xl sm:text-2xl font-extrabold"
              style={{ fontFamily: "var(--font-display)" }}
            >
              The Pun House
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-8">
            <Link href="/shop" className="font-medium underline-offset-8 hover:underline decoration-bubblegum decoration-2">Shop all</Link>
            <Link href="/shop?category=greeting-cards" className="font-medium underline-offset-8 hover:underline decoration-bubblegum decoration-2">Cards</Link>
            <Link href="/shop?category=t-shirts" className="font-medium underline-offset-8 hover:underline decoration-bubblegum decoration-2">Tees</Link>
            <Link href="/shop?category=sweatshirts" className="font-medium underline-offset-8 hover:underline decoration-bubblegum decoration-2">Sweatshirts</Link>
          </nav>

          {/* Cart + Mobile Menu */}
          <div className="flex items-center gap-4">
            <Link
              href="/cart"
              aria-label={totalItems ? `Cart, ${totalItems} ${totalItems === 1 ? "item" : "items"}` : "Cart"}
              className="relative btn-fun bg-retro-dark text-white px-3 sm:px-4 py-2 min-h-11 rounded-full font-bold flex shrink-0 items-center gap-2 whitespace-nowrap"
            >
              <Bag className="h-6 w-6 shrink-0" />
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
          <div className="lg:hidden bg-white border-t border-retro-dark/10 px-4 py-4 space-y-3 animate-slide-up">
            <Link
              href="/"
              className="block font-semibold text-lg text-retro-dark hover:text-bubblegum"
              onClick={() => setMenuOpen(false)}
            >
              Home
            </Link>
            <Link
              href="/shop"
              className="block font-semibold text-lg text-retro-dark hover:text-bubblegum"
              onClick={() => setMenuOpen(false)}
            >
              Shop All
            </Link>
            <Link
              href="/shop?category=greeting-cards"
              className="block font-semibold text-lg text-retro-dark hover:text-bubblegum"
              onClick={() => setMenuOpen(false)}
            >
              Greeting Cards
            </Link>
            <Link
              href="/shop?category=t-shirts"
              className="block font-semibold text-lg text-retro-dark hover:text-bubblegum"
              onClick={() => setMenuOpen(false)}
            >
              T-Shirts
            </Link>
            <Link
              href="/shop?category=sweatshirts"
              className="block font-semibold text-lg text-retro-dark hover:text-bubblegum"
              onClick={() => setMenuOpen(false)}
            >
              Sweatshirts
            </Link>
          </div>
        )}
      </header>

      {/* Cart notification toast */}
      {showCartNotification && (
        <div className="fixed top-20 right-4 z-50 bg-retro-dark text-white px-6 py-3 rounded-2xl shadow-2xl animate-pop-in font-bold text-lg">
          Added to cart. You&apos;re pun-stoppable!
        </div>
      )}
    </>
  );
}
