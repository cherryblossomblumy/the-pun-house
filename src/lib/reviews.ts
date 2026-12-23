// Real reviews from the Etsy shop, copied word for word on Dec 23, 2026 (etsy.com/shop/ThePunHouse#reviews).
// Add only reviews that are actually on Etsy.
export type Review = { name: string; date: string; text: string; item: string; slug?: string };

export const etsySummary = "5.0 stars from 92 reviews on Etsy";
export const etsyReviewsUrl = "https://www.etsy.com/shop/ThePunHouse#reviews";

export const reviews: Review[] = [
  { name: "Donna", date: "Jan 2025", text: "Came very quickly. The card is so cute! Love it!", item: "Cannoli love card", slug: "my-one-cannoli" },
  { name: "Katie", date: "Apr 2025", text: "Creative and unique touch to my gift!", item: "Golf anniversary card", slug: "better-than-a-hole-in-one" },
  { name: "Julie", date: "Mar 2021", text: "Perfect! Just as described, arrived quickly, good quality!", item: "Alien birthday card", slug: "out-of-this-world-birthday" },
  { name: "shannon", date: "Sep 2021", text: "Card is great quality & the printing is perfect. Super cute and will definitely be buying other products in the future.", item: "Love at First Strike card", slug: "love-at-first-strike" },
  { name: "Shelly", date: "Apr 2022", text: "Just what I was looking for a friends Hawaiian themed birthday!", item: "Lei'd Back birthday card", slug: "hope-your-birthday-is-lei-d-back" },
  { name: "Madelyn", date: "Feb 2022", text: "Super cute, great quality! Fast shipping.", item: "Golf anniversary card", slug: "better-than-a-hole-in-one" },
];

export const reviewsFor = (slug: string) => reviews.filter((r) => r.slug === slug);
