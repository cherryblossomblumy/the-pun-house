import { db } from "@/db";
import { products, categories } from "@/db/schema";
import { asc, desc, eq } from "drizzle-orm";
import Link from "next/link";
import { ProductCard } from "@/components/ProductCard";
import { CardFivePack } from "@/components/CardFivePack";
import { Reviews } from "@/components/Reviews";
import { reviews } from "@/lib/reviews";
import { occasions } from "@/lib/occasions";
import { buyableCards } from "@/lib/cards";
import { hasOptions } from "@/lib/options";

export const dynamic = "force-dynamic";

async function getFeaturedProducts() {
  const results = await db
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
      categoryEmoji: categories.emoji,
    })
    .from(products)
    .innerJoin(categories, eq(products.categoryId, categories.id))
    .where(eq(products.published, true))
    // Picks marked featured come first, then things that can be bought today.
    .orderBy(desc(products.featured), asc(products.notifyOnly), asc(products.id))
    .limit(4);

  return results;
}

async function getCategories() {
  // Only categories with something published get a tile.
  const stocked = await db.select({ id: products.categoryId }).from(products).where(eq(products.published, true));
  const ids = new Set(stocked.map((p) => p.id));
  return (await db.select().from(categories)).filter((c) => ids.has(c.id));
}


const punLines = [
  "🌮 Taco 'Bout Awesome",
  "🐝 Un-bee-lievable",
  "🥑 Avo Great Day",
  "🦥 Sloth Your Birthday",
  "🐱 Space Cat-det",
  "🍩 Donut Worry",
  "🏄 Surf's Pup",
  "☕ Espresso Yourself",
];

// Up to 12 published photos, taking turns between categories so cards and apparel mix.
async function getSlides() {
  const rows = await db
    .select({ slug: products.slug, name: products.name, image: products.image, categoryId: products.categoryId })
    .from(products)
    .where(eq(products.published, true))
    .orderBy(products.id);
  const groups = Object.values(Object.groupBy(rows, (r) => String(r.categoryId))).map((g) => g ?? []);
  const mixed = [];
  for (let i = 0; mixed.length < 12 && groups.some((g) => i < g.length); i++)
    for (const g of groups) if (g[i] && mixed.length < 12) mixed.push(g[i]);
  return mixed;
}

export default async function HomePage() {
  const [featuredProducts, allCategories, slides, cards] = await Promise.all([
    getFeaturedProducts(),
    getCategories(),
    getSlides(),
    buyableCards(),
  ]);

  return (
    <div>
      {/* Moving pun banner */}
      <div className="overflow-hidden bg-sunshine text-retro-dark py-2">
        <div className="marquee-track">
          {[0, 1].map((half) => (
            <div key={half} className="flex shrink-0" aria-hidden={half === 1}>
              {[...punLines, ...punLines].map((text, i) => (
                <span key={i} className="whitespace-nowrap px-4 font-bold text-base md:text-lg" style={{ fontFamily: "var(--font-display)" }}>
                  {text} <span aria-hidden="true" className="pl-6">•</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="/images/hero-bg.jpg"
            alt=""
            className="w-full h-full object-cover opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-[#a3245f]/90 via-[#4c1d95]/90 to-[#1e4f8f]/90" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 py-20 md:py-32 text-center text-white">
          {/* Floating emojis */}
          <div className="absolute top-10 left-10 text-5xl animate-float opacity-60">
            🌮
          </div>
          <div className="absolute top-20 right-16 text-4xl animate-float stagger-2 opacity-60">
            🐝
          </div>
          <div className="hidden lg:block absolute bottom-20 left-20 text-4xl animate-float stagger-3 opacity-60">
            🥑
          </div>
          <div className="hidden lg:block absolute bottom-10 right-10 text-5xl animate-float stagger-4 opacity-60">
            🦕
          </div>
          <div className="hidden lg:block absolute top-32 left-1/4 text-3xl animate-float stagger-5 opacity-50">
            ⭐
          </div>
          <div className="hidden lg:block absolute bottom-32 right-1/4 text-3xl animate-float stagger-1 opacity-50">
            🌈
          </div>

          <div className="animate-pop-in">
            <span className="inline-block text-6xl md:text-8xl mb-4 animate-wiggle">
              🤣
            </span>

            <h1
              className="text-5xl md:text-7xl font-bold mb-4 drop-shadow-lg"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Welcome to{" "}
              <span className="rainbow-text rainbow-bright drop-shadow-lg">
                The Pun House!
              </span>
            </h1>

            <p className="text-xl md:text-2xl font-semibold mb-2 text-white max-w-2xl mx-auto">
              Puns So Good, They Hurt 💫
            </p>

            <p className="text-lg md:text-xl font-semibold text-white max-w-xl mx-auto mb-8">
              Greeting cards, t-shirts, sweatshirts and gifts, all
              hilariously punny and guaranteed to make you smile!
            </p>

            <div className="flex flex-wrap justify-center gap-4">
              <Link
                href="/shop"
                className="btn-fun bg-sunshine text-retro-dark font-bold text-lg px-8 py-4 rounded-full shadow-xl hover:shadow-2xl inline-flex items-center gap-2"
                style={{ fontFamily: "var(--font-display)" }}
              >
                🛍️ Shop All Puns
              </Link>

              <Link
                href="/shop?category=greeting-cards"
                className="btn-fun bg-white/20 backdrop-blur-sm text-white border-2 border-white/50 font-bold text-lg px-8 py-4 rounded-full shadow-xl hover:bg-white/30 inline-flex items-center gap-2"
                style={{ fontFamily: "var(--font-display)" }}
              >
                💌 Browse Cards
              </Link>
            </div>
          </div>

        </div>
      </section>

      {/* Trust Badges */}
      <section className="bg-white border-y-4 border-sunshine">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="mx-auto grid w-fit gap-3 text-left sm:w-auto sm:grid-cols-3">
            {[
              { emoji: "🚚", text: "Free Shipping $35+" },
              { emoji: "😂", text: "100% Pun Guaranteed" },
              { emoji: "📦", text: "Made to Order" },
            ].map((badge, i) => (
              <div key={i} className="flex items-center gap-2 sm:justify-center">
                <span className="text-2xl">{badge.emoji}</span>
                <span className="font-bold text-sm text-retro-dark">
                  {badge.text}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Occasions, Valentine's first */}
      <section className="max-w-7xl mx-auto px-4 pt-12">
        <h2 className="text-3xl md:text-4xl font-bold text-retro-dark text-center mb-6" style={{ fontFamily: "var(--font-display)" }}>
          Shop by <span className="text-bubblegum">Occasion</span>
        </h2>
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-2 sm:gap-4">
          {occasions.map((o, i) => (
            <Link key={o.key} href={`/shop?occasion=${o.key}`}
              className={`product-card rounded-2xl p-4 text-center shadow-md border-2 hover:border-bubblegum ${i === 0 ? "col-span-2 lg:col-span-1 bg-bubblegum/10 border-bubblegum" : "bg-white border-transparent"}`}>
              <span aria-hidden="true" className="block text-4xl mb-1">{o.emoji}</span>
              <span className="block font-bold text-retro-dark" style={{ fontFamily: "var(--font-display)" }}>{o.name}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="max-w-7xl mx-auto px-4 py-16">
        <div className="text-center mb-10">
          <h2
            className="text-3xl md:text-4xl font-bold text-retro-dark"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Shop by <span className="text-bubblegum">Category</span> ✨
          </h2>

          <p className="text-gray-500 mt-2 text-lg">
            Find the perfect pun for every occasion!
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2 sm:gap-4">
          {allCategories.map((cat, i) => (
            <Link
              key={cat.id}
              href={`/shop?category=${cat.slug}`}
              className={`product-card bg-white rounded-2xl px-1 py-4 sm:p-6 text-center shadow-md border-2 border-transparent hover:border-bubblegum group stagger-${i + 1}`}
            >
              <span className="text-4xl sm:text-5xl block mb-2 sm:mb-3 group-hover:scale-125 transition-transform">
                {cat.emoji}
              </span>

              <h3
                className="font-bold text-sm sm:text-lg text-retro-dark"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {cat.name}
              </h3>

              <p className="hidden sm:block text-sm text-gray-600 mt-1">
                {cat.description}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* Sliding product photos */}
      <section className="overflow-hidden py-5" aria-label="A peek at the shop">
        <div className="marquee-track marquee-photos">
          {[0, 1].map((half) => (
            <div key={half} className="flex shrink-0 gap-3 pr-3" aria-hidden={half === 1}>
              {slides.map((item) => (
                <Link key={item.slug} href={`/product/${item.slug}`} tabIndex={half === 1 ? -1 : undefined} className="block shrink-0">
                  <img src={item.image} alt={item.name} width={220} height={220} className="h-40 w-40 md:h-56 md:w-56 rounded-2xl object-cover shadow-md" />
                </Link>
              ))}
            </div>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="bg-gradient-to-r from-bubblegum/10 via-grape/10 to-sky/10 py-16">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-10">
            <h2
              className="text-3xl md:text-4xl font-bold text-retro-dark"
              style={{ fontFamily: "var(--font-display)" }}
            >
              ⭐ Featured <span className="text-grape">Puns</span>
            </h2>

            <p className="text-gray-500 mt-2 text-lg">
              A few puns to get you started.
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
            {featuredProducts.map((product) => (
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

          <div className="text-center mt-10">
            <Link
              href="/shop"
              className="btn-fun inline-flex items-center gap-2 bg-gradient-to-r from-grape to-bubblegum text-white font-bold text-lg px-8 py-4 rounded-full shadow-xl"
              style={{ fontFamily: "var(--font-display)" }}
            >
              View All Products 🎉
            </Link>
          </div>
        </div>
      </section>

      {cards.length >= 5 && <CardFivePack cards={cards} />}

      <Reviews reviews={reviews} heading="What our Etsy buyers say" />

      {/* Fun CTA Banner */}
      <section className="bg-gradient-to-r from-sunshine via-coral to-bubblegum py-16 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="hidden xl:block absolute top-5 left-10 text-8xl rotate-12">
            🎈
          </div>

          <div className="hidden xl:block absolute bottom-5 right-10 text-8xl -rotate-12">
            🎉
          </div>
        </div>

        <div className="relative max-w-4xl mx-auto px-4 text-center text-retro-dark">
          <h2
            className="text-3xl md:text-5xl font-bold mb-4"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Warning: Puns May Cause Excessive Groaning 😆
          </h2>

          <p className="text-lg md:text-xl font-semibold mb-8">
            Side effects include uncontrollable laughter, eye-rolling, and the
            urge to share with friends. Shop responsibly!
          </p>

          <Link
            href="/shop"
            className="btn-fun inline-flex items-center gap-2 bg-white text-retro-dark font-bold text-xl px-10 py-5 rounded-full shadow-2xl"
            style={{ fontFamily: "var(--font-display)" }}
          >
            I Accept the Risk! 🛍️
          </Link>
        </div>
      </section>

    </div>
  );
}