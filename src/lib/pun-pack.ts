// Pun Pack bundle settings.
// Change these two numbers to change the deal everywhere:
// the /pun-pack page, the homepage banner, and checkout all read this file.
export const PUN_PACK = {
  // How many items a shopper needs in their cart to unlock the bundle deal.
  packSize: 3,
  // Percentage taken off every item once the cart reaches packSize.
  discountPercent: 15,
} as const;

export function punPackQualifies(totalQuantity: number): boolean {
  return totalQuantity >= PUN_PACK.packSize;
}

// Unit price in cents after the bundle discount (only call when it qualifies).
export function discountedUnitCents(price: number | string): number {
  const cents = Math.round(Number(price) * 100);
  return Math.round((cents * (100 - PUN_PACK.discountPercent)) / 100);
}
