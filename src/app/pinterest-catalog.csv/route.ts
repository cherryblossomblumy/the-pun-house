import { db } from "@/db";
import { products, categories } from "@/db/schema";
import { asc, eq } from "drizzle-orm";
import { SITE, absoluteUrl, inStock } from "@/lib/pinterest";

export const dynamic = "force-dynamic";

const cell = (value: string) => `"${value.replace(/"/g, '""')}"`;

// Pinterest catalog data source, read daily. Built from the same rows as the product pages.
export async function GET() {
  const rows = await db
    .select({
      id: products.id,
      name: products.name,
      slug: products.slug,
      description: products.description,
      price: products.price,
      image: products.image,
      images: products.images,
      stockCount: products.stockCount,
      notifyOnly: products.notifyOnly,
      category: categories.name,
    })
    .from(products)
    .innerJoin(categories, eq(products.categoryId, categories.id))
    .where(eq(products.published, true))
    .orderBy(asc(products.id));

  const header = ["id", "title", "description", "link", "image_link", "price", "availability", "additional_image_link", "brand", "product_type"];
  const lines = rows.map((p) =>
    [
      String(p.id),
      p.name,
      p.description,
      `${SITE}/product/${p.slug}`,
      absoluteUrl(p.image),
      `${Number(p.price).toFixed(2)} USD`,
      inStock(p) ? "in stock" : "out of stock",
      p.images.filter((i) => i !== p.image).slice(0, 10).map(absoluteUrl).join(","),
      "The Pun House",
      p.category,
    ].map(cell).join(",")
  );

  return new Response([header.join(","), ...lines].join("\r\n") + "\r\n", {
    headers: { "Content-Type": "text/csv; charset=utf-8" },
  });
}
