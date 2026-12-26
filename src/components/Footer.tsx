import { NewsletterSignup } from "@/components/NewsletterSignup";
import Link from "next/link";
import { House } from "./Icons";

export function Footer() {
  return (
    <footer className="bg-retro-dark text-white mt-16">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="md:col-span-1">
            <div className="flex items-center gap-2">
  <House className="h-8 w-8 text-sunshine" />
  <span
    className="text-2xl font-extrabold"
    style={{ fontFamily: "var(--font-display)" }}
  >
    The Pun House
  </span>
</div>
            <p className="mt-3 text-gray-300 text-sm">
              Life&apos;s too short for boring gifts. We make puns so good,
              they&apos;ll make you groan AND grin.
            </p>
            <a
              href="https://www.pinterest.com/thepunhouse/"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-block text-sm font-bold underline hover:text-bubblegum"
            >
              Follow us on Pinterest
            </a>
          </div>

          {/* Shop */}
          <div>
            <h3
              className="text-lg font-bold text-sunshine mb-3"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Shop Puns
            </h3>
            <ul className="space-y-2 text-gray-300">
              <li>
                <Link
                  href="/shop?category=greeting-cards"
                  className="hover:text-bubblegum transition-colors"
                >
                  Greeting Cards
                </Link>
              </li>
              <li>
                <Link
                  href="/shop?category=t-shirts"
                  className="hover:text-bubblegum transition-colors"
                >
                  T-Shirts
                </Link>
              </li>
              <li>
                <Link
                  href="/shop?category=sweatshirts"
                  className="hover:text-bubblegum transition-colors"
                >
                  Sweatshirts
                </Link>
              </li>
            </ul>
          </div>

          {/* Help */}
          <div>
            <h3
              className="text-lg font-bold text-sunshine mb-3"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Help & Info
            </h3>
            <ul className="space-y-2 text-gray-300">
              <li>
  <Link
    href="/shipping"
    className="hover:text-bubblegum transition-colors"
  >
    Shipping Info
  </Link>
</li>

<li>
  <Link
    href="/returns"
    className="hover:text-bubblegum transition-colors"
  >
    Returns & Exchanges
  </Link>
</li>

<li>
  <Link
    href="/faq"
    className="hover:text-bubblegum transition-colors"
  >
    FAQ
  </Link>
</li>

<li>
  <Link
    href="/contact"
    className="hover:text-bubblegum transition-colors"
  >
    Contact Us
  </Link>
</li>

<li>
  <Link
    href="/privacy"
    className="hover:text-bubblegum transition-colors"
  >
    Privacy Policy
  </Link>
</li>

<li>
  <Link
    href="/terms"
    className="hover:text-bubblegum transition-colors"
  >
    Terms of Service
  </Link>
</li>
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h3
              className="text-lg font-bold text-sunshine mb-3"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Get Punny Updates!
            </h3>
            <p className="text-gray-300 text-sm mb-3">
              Subscribe for new puns, deals, and bad jokes delivered right to
              your inbox!
            </p>
            <NewsletterSignup />
          </div>
        </div>

        <div className="border-t border-white/10 mt-10 pt-6 text-center text-gray-400 text-sm">
          <p>© 2026 The Pun House. All puns reserved.</p>
          <p className="mt-1">Made with love and way too many dad jokes.</p>
          <p className="mt-2"><Link href="/admin" prefetch={false} className="underline">Shop admin</Link></p>
        </div>
      </div>
    </footer>
  );
}
