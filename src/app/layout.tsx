import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { PINTEREST_DOMAIN_VERIFY } from "@/lib/pinterest";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CartProvider } from "@/components/CartProvider";
import { Analytics } from "@/components/Analytics";
import { CookieConsent } from "@/components/CookieConsent";

export const metadata: Metadata = {
  metadataBase: new URL("https://thepunhouse.com"),
  verification: PINTEREST_DOMAIN_VERIFY
    ? { other: { "p:domain_verify": PINTEREST_DOMAIN_VERIFY } }
    : undefined,
  openGraph: {
    siteName: "The Pun House",
    type: "website",
    images: [{ url: "/share.jpg", width: 1200, height: 630, alt: "The Pun House" }],
  },
  twitter: { card: "summary_large_image" },
  title: "The Pun House | Puns So Good, They Hurt",
  description:
    "The punniest shop on the internet! Greeting cards, T-shirts and sweatshirts that'll make you groan and grin.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,800&family=Caveat:wght@600&family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body
        className="bg-retro-bg text-retro-dark antialiased font-body min-h-screen flex flex-col"
        style={{ fontFamily: "var(--font-body)" }}
      >
        <CartProvider>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
        </CartProvider>
<Analytics />
<CookieConsent />
        
      </body>
    </html>
  );
}
