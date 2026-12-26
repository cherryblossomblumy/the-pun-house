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
import { PunOfTheDay } from "@/components/PunOfTheDay";
import { PunCards } from "@/components/PunCards";
import { Arrow, Truck, Pencil, Heart } from "@/components/Icons";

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
      images: products.images,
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
  "Taco 'Bout Awesome",
  "Un-bee-lievable",
  "Avo Great Day",
  "Sloth Your Birthday",
  "Space Cat-det",
  "Donut Worry",
  "Surf's Pup",
  "Espresso Yourself",
];

export default async function HomePage() {
  const [featuredProducts, allCategories, all, cards] = await Promise.all([
    getFeaturedProducts(),
    getCategories(),
    db.select({ slug: products.slug, name: products.name, image: products.image, images: products.images, categoryId: products.categoryId }).from(products).where(eq(products.published, true)).orderBy(products.id),
    buyableCards(),
  ]);
  const bySlug = new Map(all.map((p) => [p.slug, p]));
  const hero = ["let-s-shellebrate", "you-re-all-that-and-dim-sum", "thanks-fur-everything", "hope-your-birthday-is-lei-d-back", "crabsolutely"]
    .flatMap((slug) => { const p = bySlug.get(slug); return p && p.images[1] ? [{ slug, name: p.name, front: p.images[0], inside: p.images[1] }] : []; });
  const display = { fontFamily: "var(--font-display)" };
  const occasionArt: Record<string, string> = { valentines: "olive-you", birthday: "hap-brie-birthday", anniversary: "love-at-first-strike", "thank-you": "thanks-fur-everything", "just-because": "sorry-i-lost-my-tempura" };

  return (
    <div>
      <div className="overflow-hidden bg-retro-dark py-2 text-white">
        <div className="marquee-track">
          {[0, 1].map((half) => (
            <div key={half} className="flex shrink-0" aria-hidden={half === 1}>
              {[...punLines, ...punLines].map((text, i) => (
                <span key={i} className="font-hand whitespace-nowrap px-4 text-xl">{text} <span aria-hidden="true" className="pl-6 text-sunshine">*</span></span>
              ))}
            </div>
          ))}
        </div>
      </div>

      <section className="overflow-hidden bg-blush">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-12 md:grid-cols-2 md:py-20">
          <div>
            <h1 className="text-5xl font-extrabold leading-[0.95] sm:text-6xl lg:text-8xl" style={display}>Puns so good,<br />they <span className="text-bubblegum">hurt.</span></h1>
            <p className="mt-6 max-w-md text-lg">Greeting cards, tees and sweatshirts for people who love a good groan.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/shop" className="btn-fun btn-ink">Shop all puns <Arrow className="h-5 w-5" /></Link>
              <Link href="/shop?category=greeting-cards" className="btn-fun inline-flex min-h-12 items-center rounded-full border-2 border-retro-dark px-6 font-bold">Browse cards</Link>
            </div>
          </div>
          <PunCards cards={hero} />
        </div>
      </section>

      <section className="border-b border-retro-dark/10">
        <ul className="mx-auto flex max-w-5xl flex-col items-start gap-3 px-5 py-5 text-sm font-bold sm:flex-row sm:justify-between">
          <li className="flex items-center gap-2"><Truck /> Free shipping $35+</li>
          <li className="flex items-center gap-2"><Pencil /> Made to order</li>
          <li className="flex items-center gap-2"><Heart /> 5.0 stars on Etsy</li>
        </ul>
      </section>

      <section className="mx-auto max-w-7xl px-5 pt-14">
        <h2 className="mb-6 text-3xl font-extrabold md:text-5xl" style={display}>What&apos;s the occasion?</h2>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
          {occasions.map((o, i) => (
            <Link key={o.key} href={`/shop?occasion=${o.key}`} className={`swap reveal group ${i === 0 ? "col-span-2 lg:col-span-1" : ""}`}>
              <div className={`overflow-hidden rounded-3xl ${i === 0 ? "aspect-[4/3] lg:aspect-[4/5]" : "aspect-[4/5]"}`}>
                <img src={bySlug.get(occasionArt[o.key])?.image} alt="" className="h-full w-full object-cover" />
              </div>
              <span className="mt-2 block text-lg font-extrabold group-hover:text-grape" style={display}>{o.name}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-16">
        <div className="mb-6 flex items-end justify-between gap-4">
          <h2 className="text-3xl font-extrabold md:text-5xl" style={display}>Featured puns</h2>
          <Link href="/shop" className="whitespace-nowrap font-bold underline underline-offset-4">View all</Link>
        </div>
        <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 lg:grid-cols-4">
          {featuredProducts.map((product) => (
            <ProductCard key={product.id} {...product} needsChoice={hasOptions(product.options)} />
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-16">
        <div className="grid gap-4 md:grid-cols-3">
          {allCategories.map((cat, i) => {
            const art = bySlug.get({ "greeting-cards": "my-one-cannoli", "t-shirts": "stay-pawsitive-tee", sweatshirts: "alcohol-you-later-sweatshirt-bar-glasses" }[cat.slug] ?? "") ?? all.find((p) => p.categoryId === cat.id);
            return (
              <Link key={cat.id} href={`/shop?category=${cat.slug}`} className={`swap reveal flex items-center gap-4 overflow-hidden rounded-3xl p-3 md:flex-col md:items-stretch ${["bg-butter", "bg-lilac", "bg-blush"][i % 3]}`}>
                <div className="h-28 w-28 shrink-0 overflow-hidden rounded-2xl md:h-auto md:w-full md:aspect-square"><img src={art?.image} alt="" className="h-full w-full object-cover" /></div>
                <span className="flex flex-1 items-center justify-between px-1 text-2xl font-extrabold" style={display}>{cat.name} <Arrow /></span>
              </Link>
            );
          })}
        </div>
      </section>

      {cards.length >= 5 && <CardFivePack cards={cards} />}

      <Reviews reviews={reviews} heading="What our Etsy buyers say" />

      <PunOfTheDay />

      <section className="mx-auto mt-6 max-w-7xl px-5">
        <div className="rounded-[2rem] bg-grape px-6 py-14 text-center text-white">
          <h2 className="text-3xl font-extrabold md:text-5xl" style={display}>Warning: may cause excessive groaning.</h2>
          <p className="font-hand mt-3 text-3xl text-sunshine">shop responsibly 😆</p>
          <Link href="/shop" className="btn-fun mt-6 inline-flex min-h-12 items-center gap-2 rounded-full bg-white px-7 font-bold text-retro-dark">I accept the risk <Arrow className="h-5 w-5" /></Link>
        </div>
      </section>
    </div>
  );
}
