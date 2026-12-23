import { and, eq, gt } from "drizzle-orm";
import { db } from "@/db";
import { categories, products } from "@/db/schema";

// Cards that can actually be bought today. The 5-card row stays hidden until there are five.
export async function buyableCards() {
  return db
    .select({ id: products.id, name: products.name, price: products.price, image: products.image })
    .from(products)
    .innerJoin(categories, eq(products.categoryId, categories.id))
    .where(and(eq(categories.slug, "greeting-cards"), eq(products.published, true), eq(products.notifyOnly, false), gt(products.stockCount, 0)))
    .orderBy(products.id);
}
