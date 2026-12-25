import { db } from "@/db";
import { products, categories } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { notFound } from "next/navigation";
import Link from "next/link";
import { NotifyMe } from "@/components/NotifyMe";
import { AddToCartButton } from "@/components/AddToCartButton";
import { BuyOptions } from "@/components/BuyOptions";
import { hasOptions } from "@/lib/options";
import { reviewsFor } from "@/lib/reviews";
import { Reviews } from "@/components/Reviews";
import { absoluteUrl, inStock } from "@/lib/pinterest";
import { ProductGallery } from "@/components/ProductGallery";

export const dynamic = "force-dynamic";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: ProductPageProps) {
  const { slug } = await params;

  const results = await db
    .select({
      name: products.name,
      description: products.description,
      image: products.image,
    })
    .from(products)
    .where(
      and(
        eq(products.slug, slug),
        eq(products.published, true)
      )
    )
    .limit(1);

  if (results.length === 0) {
    return {
      title: "Product Not Found | The Pun House",
    };
  }

  const product = results[0];

  return {
    title: `${product.name} | The Pun House`,
    description: product.description.slice(0, 160),
    alternates: {
      canonical: `https://thepunhouse.com/product/${slug}`,
    },
    openGraph: {
      title: `${product.name} | The Pun House`,
      description: product.description.slice(0, 160),
      url: `https://thepunhouse.com/product/${slug}`,
      siteName: "The Pun House",
      images: [
        {
          url: product.image,
          alt: product.name,
        },
      ],
    },
  };
}

export default async function ProductPage({
  params,
}: ProductPageProps) {
  const { slug } = await params;

  const results = await db
    .select({
      id: products.id,
      name: products.name,
      slug: products.slug,
      tagline: products.tagline,
      description: products.description,
      price: products.price,
      comparePrice: products.comparePrice,
      image: products.image,
      images: products.images,
      featured: products.featured,
      bestSeller: products.bestSeller,
      stockCount: products.stockCount,
      notifyOnly: products.notifyOnly,
      options: products.options,
      categoryName: categories.name,
      categorySlug: categories.slug,
      categoryEmoji: categories.emoji,
    })
    .from(products)
    .innerJoin(categories, eq(products.categoryId, categories.id))
    .where(
      and(
        eq(products.slug, slug),
        eq(products.published, true)
      )
    )
    .limit(1);

  if (results.length === 0) {
    notFound();
  }

  const product = results[0];

  const discount = product.comparePrice
    ? Math.round(
        ((parseFloat(product.comparePrice) -
          parseFloat(product.price)) /
          parseFloat(product.comparePrice)) *
          100
      )
    : 0;

  const productImages =
    product.images.length > 0
      ? product.images
      : [product.image];

  const productUrl = `https://thepunhouse.com/product/${product.slug}`;

  const productSchema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    image: productImages.map(absoluteUrl),
    sku: String(product.id),
    brand: {
      "@type": "Brand",
      name: "The Pun House",
    },
    category: product.categoryName,
    offers: {
      "@type": "Offer",
      url: productUrl,
      priceCurrency: "USD",
      price: parseFloat(product.price).toFixed(2),
      availability:
        inStock(product)
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
    },
  };

  // Get related products from same category
  const related = await db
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
      categoryEmoji: categories.emoji,
    })
    .from(products)
    .innerJoin(categories, eq(products.categoryId, categories.id))
    .where(
      and(
        eq(categories.slug, product.categorySlug),
        eq(products.published, true)
      )
    )
    .limit(4);

  const relatedProducts = related.filter(
    (p) => p.id !== product.id
  );

  return (
    <div>
      <meta property="og:type" content="product" />
      <meta property="product:price:amount" content={productSchema.offers.price} />
      <meta property="product:price:currency" content="USD" />
      <meta property="og:availability" content={inStock(product) ? "instock" : "out of stock"} />
      <meta property="product:brand" content="The Pun House" />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(productSchema).replace(/</g, "\\u003c"),
        }}
      />

      {/* Breadcrumbs */}
      <div className="max-w-7xl mx-auto px-4 py-4">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-gray-500">
          <Link href="/" className="whitespace-nowrap hover:text-bubblegum">
            Home
          </Link>
          <span>›</span>
          <Link href="/shop" className="whitespace-nowrap hover:text-bubblegum">
            Shop
          </Link>
          <span>›</span>
          <Link
            href={`/shop?category=${product.categorySlug}`}
            className="whitespace-nowrap hover:text-bubblegum"
          >
            {product.categoryEmoji} {product.categoryName}
          </Link>
          <span>›</span>
          <span className="min-w-0 text-retro-dark font-semibold">
            {product.name}
          </span>
        </nav>
      </div>

      {/* Product Detail */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          {/* Product Gallery */}
          <ProductGallery
            images={productImages}
            name={product.name}
            bestSeller={product.bestSeller}
            discount={discount}
          />

          {/* Details */}
          <div className="flex flex-col justify-center">
            <div className="flex items-center gap-2 mb-2">
              <Link
                href={`/shop?category=${product.categorySlug}`}
                className="bg-grape/10 text-grape font-semibold text-sm px-3 py-1 rounded-full hover:bg-grape/20 transition-colors"
              >
                {product.categoryEmoji} {product.categoryName}
              </Link>
            </div>

            <h1
              className="text-3xl md:text-4xl font-bold text-retro-dark mb-2"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {product.name}
            </h1>

            {/* Some older taglines are the description cut off mid-sentence; those stay hidden. */}
            {product.tagline && product.tagline.length <= 80 && <p className="text-lg text-gray-500 mb-4">
              {product.tagline}
            </p>}

            {/* Price (apparel with choices shows it beside the size picker) */}
            {!hasOptions(product.options) && <div className="flex items-center gap-3 mb-6">
              <span
                className="text-4xl font-bold text-grape"
                style={{ fontFamily: "var(--font-display)" }}
              >
                ${parseFloat(product.price).toFixed(2)}
              </span>

              {product.comparePrice && (
                <>
                  <span className="text-xl text-gray-600 line-through">
                    $
                    {parseFloat(product.comparePrice).toFixed(2)}
                  </span>

                  <span className="bg-bubblegum/10 text-bubblegum font-bold text-sm px-3 py-1 rounded-full">
                    You save $
                    {(
                      parseFloat(product.comparePrice) -
                      parseFloat(product.price)
                    ).toFixed(2)}
                    !
                  </span>
                </>
              )}
            </div>}

            {product.notifyOnly ? <div className="space-y-3 mb-6">
              {hasOptions(product.options) && <BuyOptions productId={product.id} price={product.price} options={product.options} comingSoon />}
              <p className="font-bold text-grape">Coming soon</p>
              <NotifyMe slug={slug} />
            </div> : <>
            {/* Stock */}
            {product.stockCount > 0 ? (
              <div className="flex items-center gap-2 mb-6">
                <span className="w-3 h-3 bg-mint rounded-full animate-pulse" />

                <span className="text-mint font-semibold text-sm">
                  Made to order
                </span>
              </div>
            ) : (
              <div className="flex items-center gap-2 mb-6">
                <span className="w-3 h-3 bg-gray-400 rounded-full" />
                <span className="text-gray-500 font-semibold text-sm">
                  Currently out of stock
                </span>
              </div>
            )}

            {/* Add to Cart */}
            {hasOptions(product.options) && product.stockCount > 0
              ? <BuyOptions productId={product.id} price={product.price} options={product.options} />
              : <AddToCartButton productId={product.id} />}

            </>}

            {/* Description */}
            <div className="bg-cream rounded-2xl p-6 mb-6 border-2 border-sunshine/30">
              <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                {product.description}
              </p>
            </div>

            {/* Perks */}
            <div className="flex flex-wrap gap-x-6 gap-y-2 mt-6">
              {[
                { emoji: "🚚", text: "Free shipping $35+" },
                { emoji: "📦", text: "Ships in 2–4 business days" },
              ].map((perk, i) => (
                <div
                  key={i}
                  className="flex items-center gap-2 whitespace-nowrap text-sm text-gray-600"
                >
                  <span>{perk.emoji}</span>
                  <span>{perk.text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {reviewsFor(product.slug).length > 0 && <Reviews reviews={reviewsFor(product.slug)} heading="Reviews of this card from our Etsy shop" />}

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 py-16">
          <h2
            className="text-2xl md:text-3xl font-bold text-retro-dark text-center mb-8"
            style={{ fontFamily: "var(--font-display)" }}
          >
            You Might Also Like 💝
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {relatedProducts.map((p) => (
              <div
                key={p.id}
                className="product-card bg-white rounded-3xl overflow-hidden shadow-lg border-2 border-transparent hover:border-bubblegum"
              >
                <Link href={`/product/${p.slug}`}>
                  <img
                    src={p.image}
                    alt={p.name}
                    className="w-full aspect-square object-cover"
                  />

                  <div className="p-4">
                    <h3
                      className="font-bold text-retro-dark"
                      style={{ fontFamily: "var(--font-display)" }}
                    >
                      {p.name}
                    </h3>

                    {p.tagline && p.tagline.length <= 80 && <p className="text-sm text-gray-500">
                      {p.tagline}
                    </p>}

                    <span className="text-grape font-bold text-lg mt-2 block">
                      ${parseFloat(p.price).toFixed(2)}
                    </span>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}