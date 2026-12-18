import type { Metadata } from "next";
import { db } from "@/db";
import { products, categories } from "@/db/schema";
import { eq } from "drizzle-orm";
import { PunPackBuilder } from "@/components/PunPackBuilder";
import { PUN_PACK_MIN, PUN_PACK_TIERS } from "@/lib/pun-pack";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Build a Pun Pack 🎁 — The Pun House",
  description: `Pick any ${PUN_PACK_MIN.minItems} or more items and save ${PUN_PACK_MIN.discountPercent}% — ${PUN_PACK_TIERS[0].discountPercent}% off ${PUN_PACK_TIERS[0].minItems} or more. The perfect punny gift bundle!`,
};

async function getProducts() {
  return await db
    .select({
      id: products.id,
      name: products.name,
      slug: products.slug,
      tagline: products.tagline,
      price: products.price,
      image: products.image,
      stockCount: products.stockCount,
      categoryEmoji: categories.emoji,
      categoryName: categories.name,
    })
    .from(products)
    .innerJoin(categories, eq(products.categoryId, categories.id))
    .where(eq(products.published, true));
}

export default async function PunPackPage() {
  const allProducts = await getProducts();

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="text-center mb-10">
        <span className="inline-block text-6xl mb-3 animate-wiggle">🎁</span>
        <h1
          className="text-4xl md:text-5xl font-bold text-retro-dark"
          style={{ fontFamily: "var(--font-display)" }}
        >
          Build a <span className="rainbow-text">Pun Pack</span>
        </h1>
        <p className="text-lg text-gray-500 mt-3 max-w-xl mx-auto">
          Pick any {PUN_PACK_MIN.minItems} or more items and save{" "}
          {PUN_PACK_MIN.discountPercent}% on all of them — or grab{" "}
          {PUN_PACK_TIERS[0].minItems}+ for {PUN_PACK_TIERS[0].discountPercent}
          % off. Mix cards, shirts, posters, mugs — whatever makes you groan
          the most!
        </p>
      </div>

      <PunPackBuilder products={allProducts} />
    </div>
  );
}
