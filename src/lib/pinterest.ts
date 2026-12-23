export const SITE = "https://thepunhouse.com";

// The content value of Pinterest's "Add HTML tag" site claim. Public, not a secret.
export const PINTEREST_DOMAIN_VERIFY: string = "";

export function absoluteUrl(path: string) {
  return new URL(path, SITE).toString();
}

export function inStock(product: { stockCount: number; notifyOnly: boolean }) {
  return product.stockCount > 0 && !product.notifyOnly;
}
