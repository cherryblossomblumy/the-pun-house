import { db } from "@/db";
import { products, categories } from "@/db/schema";
import { eq } from "drizzle-orm";
import Link from "next/link";
import type { Metadata } from "next";
import { ProductCard } from "@/components/ProductCard";
import { CardFivePack } from "@/components/CardFivePack";
import { occasions } from "@/lib/occasions";
import { buyableCards } from "@/lib/cards";
import { hasOptions } from "@/lib/options";

export const dynamic = "force-dynamic";

interface ShopPageProps {
  searchParams: Promise<{ category?: string; occasion?: string }>;
}

const shopCopy: Record<string, [string, string]> = {
  "greeting-cards": ["Funny Pun Greeting Cards", "Pun greeting cards for birthdays, love, thank-yous and more from The Pun House."],
  "t-shirts": ["Pun T-Shirts", "Browse pun T-shirts from The Pun House."],
  sweatshirts: ["Funny Pun Sweatshirts", "Pun sweatshirts for drinks, brunch and bananas from The Pun House."],
};

export async function generateMetadata({ searchParams }: ShopPageProps): Promise<Metadata> {
  const { category, occasion } = await searchParams;
  const event = occasions.find((o) => o.key === occasion);
  if (event) {
    const title = `${event.name} Pun Cards | The Pun House`;
    const description = `${event.name} pun cards from The Pun House. ${event.blurb}`;
    const url = `/shop?occasion=${event.key}`;
    return {
      title,
      description,
      alternates: { canonical: url },
      openGraph: { title, description, url, siteName: "The Pun House", type: "website", images: [{ url: "/share.jpg", width: 1200, height: 630, alt: "The Pun House" }] },
    };
  }
  const known = category ? shopCopy[category] : undefined;
  const [name, description] = known ?? ["Shop All Pun Cards & Apparel", "Browse every pun greeting card, T-shirt and sweatshirt from The Pun House."];
  const title = `${name} | The Pun House`;
  const url = known ? `/shop?category=${category}` : "/shop";
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, siteName: "The Pun House", type: "website", images: [{ url: "/share.jpg", width: 1200, height: 630, alt: "The Pun House" }] },
  };
}

export default async function ShopPage({ searchParams }: ShopPageProps) {
  const params = await searchParams;
  const categorySlug = params.category;
  const occasion = occasions.find((o) => o.key === params.occasion);

  const allCategories = await db.select().from(categories);

  const allProducts = await db
    .select({
      id: products.id,
      name: products.name,
      slug: products.slug,
      tagline: products.tagline,
      price: products.price,
      comparePrice: products.comparePrice,
      image: products.image,
      featured: products.featured,
      bestSeller: products.bestSeller,
      notifyOnly: products.notifyOnly,
      options: products.options,
      categorySlug: categories.slug,
      categoryEmoji: categories.emoji,
    })
    .from(products)
    .innerJoin(categories, eq(products.categoryId, categories.id))
    .where(eq(products.published, true));

  const filteredProducts = occasion
    ? occasion.slugs.flatMap((slug) => allProducts.filter((p) => p.slug === slug))
    : categorySlug
      ? allProducts.filter((p) => p.categorySlug === categorySlug)
      : allProducts;
  const cards = occasion || categorySlug === "greeting-cards" ? await buyableCards() : [];

  const currentCategory = categorySlug
    ? allCategories.find((c) => c.slug === categorySlug)
    : null;

  return (
    <div>
      {/* Hero Banner */}
      <section className="bg-gradient-to-r from-[#4c1d95] via-[#a3245f] to-[#1e4f8f] py-8 md:py-16 text-white text-center relative overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          <div className="hidden md:block absolute top-5 left-10 text-6xl animate-float">
            🛍️
          </div>
          <div className="hidden md:block absolute bottom-5 right-10 text-6xl animate-float stagger-3">
            🎁
          </div>
        </div>

        <div className="relative max-w-4xl mx-auto px-4">
          <h1
            className="text-4xl md:text-5xl font-bold mb-3"
            style={{ fontFamily: "var(--font-display)" }}
          >
            {occasion
              ? `${occasion.emoji} ${occasion.name}`
              : currentCategory
              ? `${currentCategory.emoji} ${currentCategory.name}`
              : "🛍️ Shop All Puns"}
          </h1>

          <p className="text-lg font-semibold text-white">
            {occasion
              ? occasion.blurb
              : currentCategory
              ? currentCategory.description
              : "Browse our entire collection of pun-tastic goodies!"}
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 py-10">
        {/* Occasion Filter */}
        <nav aria-label="Shop by occasion" className="flex flex-wrap justify-center gap-2 mb-4">
          {occasions.map((o) => (
            <Link key={o.key} href={`/shop?occasion=${o.key}`} aria-current={occasion?.key === o.key ? "page" : undefined}
              className={`shrink-0 whitespace-nowrap rounded-full px-4 py-2.5 text-sm font-bold ${occasion?.key === o.key ? "bg-grape text-white" : "bg-grape/10 text-retro-dark"}`}>
              {o.emoji} {o.name}
            </Link>
          ))}
        </nav>

        {/* Category Filter */}
        <div className="flex flex-wrap gap-3 mb-8 justify-center">
          <Link
            href="/shop"
            className={`btn-fun px-5 py-2.5 rounded-full font-bold text-sm shadow-md transition-all ${
              !categorySlug && !occasion
                ? "bg-gradient-to-r from-bubblegum to-grape text-white"
                : "bg-white text-retro-dark border-2 border-gray-200 hover:border-bubblegum"
            }`}
          >
            🌟 All
          </Link>

          {allCategories.filter((cat) => allProducts.some((p) => p.categorySlug === cat.slug)).map((cat) => (
            <Link
              key={cat.id}
              href={`/shop?category=${cat.slug}`}
              className={`btn-fun px-5 py-2.5 rounded-full font-bold text-sm shadow-md transition-all ${
                categorySlug === cat.slug
                  ? "bg-gradient-to-r from-bubblegum to-grape text-white"
                  : "bg-white text-retro-dark border-2 border-gray-200 hover:border-bubblegum"
              }`}
            >
              {cat.emoji} {cat.name}
            </Link>
          ))}
        </div>

        {/* Results count */}
        <p className="text-gray-500 mb-6 text-center">
          Showing{" "}
          <span className="font-bold text-grape">
            {filteredProducts.length}
          </span>{" "}
          pun-derful products
        </p>

        {/* Product Grid */}
        {filteredProducts.length > 0 ? (
          <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-6">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                id={product.id}
                name={product.name}
                slug={product.slug}
                tagline={product.tagline}
                price={product.price}
                comparePrice={product.comparePrice}
                image={product.image}
                bestSeller={product.bestSeller}
                notifyOnly={product.notifyOnly}
                needsChoice={hasOptions(product.options)}
                featured={product.featured}
                categoryEmoji={product.categoryEmoji}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <span className="text-6xl block mb-4">😢</span>

            <h3
              className="text-2xl font-bold text-retro-dark"
              style={{ fontFamily: "var(--font-display)" }}
            >
              No puns found!
            </h3>

            <p className="text-gray-500 mt-2">
              That&apos;s un-pun-acceptable! Try another category.
            </p>
          </div>
        )}
      </div>

      {cards.length >= 5 && <CardFivePack cards={cards} />}
    </div>
  );
}