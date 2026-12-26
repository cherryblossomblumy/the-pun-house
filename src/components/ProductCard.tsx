"use client";

import Link from "next/link";
import { useCart } from "./CartProvider";

interface ProductCardProps {
  id: number;
  name: string;
  slug: string;
  tagline: string;
  price: string;
  comparePrice: string | null;
  image: string;
  bestSeller: boolean;
  featured: boolean;
  notifyOnly?: boolean;
  needsChoice?: boolean;
  categoryEmoji?: string;
  images?: string[] | null;
}

export function ProductCard({
  id,
  name,
  slug,
  tagline,
  price,
  comparePrice,
  image,
  bestSeller,
  featured,
  images,
  notifyOnly,
  needsChoice,
}: ProductCardProps) {
  const { addToCart, isLoading } = useCart();

  const discount = comparePrice
    ? Math.round(
        ((parseFloat(comparePrice) - parseFloat(price)) /
          parseFloat(comparePrice)) *
          100
      )
    : 0;

  const back = images && images.length > 1 && images[1] !== image ? images[1] : null;
  const action = "btn-fun mt-3 inline-flex h-11 items-center justify-center self-start rounded-full border-2 border-retro-dark px-4 text-sm font-bold hover:bg-retro-dark hover:text-white disabled:opacity-50";

  return (
    <div className="reveal group relative flex h-full flex-col">
      <Link href={`/product/${slug}`} className="swap relative block aspect-square overflow-hidden rounded-2xl bg-cream">
        <img src={image} alt={name} loading="lazy" className="swap-front h-full w-full object-cover" />
        {back && <img src={back} alt="" loading="lazy" className="swap-back absolute inset-0 h-full w-full object-cover opacity-0" />}
        {discount > 0 && <span className="absolute left-3 top-3 rounded-full bg-butter px-3 py-1 text-xs font-bold">{discount}% off</span>}
      </Link>
      <div className="flex flex-1 flex-col pt-3">
        <Link href={`/product/${slug}`}>
          <h3 className="line-clamp-2 text-sm font-bold leading-snug group-hover:text-grape sm:text-base" style={{ fontFamily: "var(--font-body)", letterSpacing: 0 }}>{name}</h3>
        </Link>
        <p className="mt-1 text-sm sm:text-base">${parseFloat(price).toFixed(2)}{comparePrice && <span className="ml-2 text-gray-500 line-through">${parseFloat(comparePrice).toFixed(2)}</span>}</p>
        <div className="mt-auto flex">
          {notifyOnly ? <Link href={`/product/${slug}`} className={action}>Notify me</Link>
            : needsChoice ? <Link href={`/product/${slug}`} className={action}>Choose size</Link>
            : <button onClick={() => addToCart(id)} disabled={isLoading} className={action}>{isLoading ? "Adding..." : "Add to cart"}</button>}
        </div>
      </div>
    </div>
  );
}
