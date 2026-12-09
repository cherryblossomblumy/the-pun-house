// Pun Pack bundle settings (tiered).
// Change these numbers to change the deal everywhere:
// the /pun-pack page, the homepage banner, and checkout all read this file.
// List tiers biggest-first: the first tier the cart reaches is the one that applies.
export const PUN_PACK_TIERS = [
  { minItems: 5, discountPercent: 15 },
  { minItems: 3, discountPercent: 10 },
] as const;

// The smallest bundle, used for "pick N more" hints and page copy.
export const PUN_PACK_MIN = PUN_PACK_TIERS[PUN_PACK_TIERS.length - 1];

// The tier a cart of this size unlocks, or null if it doesn't qualify yet.
export function punPackTier(totalQuantity: number) {
  return PUN_PACK_TIERS.find((tier) => totalQuantity >= tier.minItems) ?? null;
}

export function punPackQualifies(totalQuantity: number): boolean {
  return punPackTier(totalQuantity) !== null;
}

export function punPackDiscountPercent(totalQuantity: number): number {
  return punPackTier(totalQuantity)?.discountPercent ?? 0;
}

// Unit price in cents after the bundle discount for a cart of this size.
export function discountedUnitCents(
  price: number | string,
  totalQuantity: number
): number {
  const cents = Math.round(Number(price) * 100);
  return Math.round(
    (cents * (100 - punPackDiscountPercent(totalQuantity))) / 100
  );
}

// Short deal text like "10% off 3+, 15% off 5+ items", smallest tier first.
export function punPackDealText(): string {
  const deals = [...PUN_PACK_TIERS]
    .reverse()
    .map((tier) => `${tier.discountPercent}% off ${tier.minItems}+`)
    .join(", ");
  return `${deals} items`;
}
