// Size and color choices for apparel. Used by the product page, cart, checkout, order records and admin.
export type ProductOptions = {
  sizes: { name: string; extra: number }[];
  colors: { name: string; image?: string }[];
};

// Names travel through Stripe metadata as "id:qty:cents:size:color", so keep them free of ':' and ','.
const clean = (value: string) => value.replace(/[:,]/g, " ").replace(/\s+/g, " ").trim().slice(0, 40);

export function hasOptions(options: ProductOptions | null | undefined): options is ProductOptions {
  return Boolean(options && (options.sizes.length || options.colors.length));
}

export function extraFor(options: ProductOptions | null | undefined, size: string | null | undefined) {
  return options?.sizes.find((s) => s.name === size)?.extra ?? 0;
}

export function unitPrice(price: string | number, options: ProductOptions | null | undefined, size: string | null | undefined) {
  return (Math.round(Number(price) * 100) + Math.round(extraFor(options, size) * 100)) / 100;
}

// Returns the choice to store, or null when it isn't one this product offers.
export function resolveChoice(options: ProductOptions | null | undefined, size?: unknown, color?: unknown) {
  if (!hasOptions(options)) return { size: null, color: null };
  const pick = (list: { name: string }[], value: unknown) => {
    if (!list.length) return null;
    if (list.length === 1 && !value) return list[0].name;
    return list.find((item) => item.name === value)?.name;
  };
  const s = pick(options.sizes, size);
  const c = pick(options.colors, color);
  if (s === undefined || c === undefined) return null;
  return { size: s, color: c };
}

export function choiceLabel(size?: string | null, color?: string | null) {
  return [size ? `Size ${size}` : "", color ?? ""].filter(Boolean).join(", ");
}

// Admin fields: "XS, S, M, L, XL, 2X +4" and "Black, White".
export function sizesToText(options: ProductOptions | null | undefined) {
  return (options?.sizes ?? []).map((s) => (s.extra ? `${s.name} +${s.extra}` : s.name)).join(", ");
}
export function colorsToText(options: ProductOptions | null | undefined) {
  return (options?.colors ?? []).map((c) => c.name).join(", ");
}
export function optionsFromText(sizes: string, colors: string, previous?: ProductOptions | null): ProductOptions | null {
  const parts = (text: string) => text.split(",").map((t) => t.trim()).filter(Boolean);
  const unique = <T extends { name: string }>(list: T[]) => list.filter((item, i) => item.name && list.findIndex((other) => other.name === item.name) === i);
  const next: ProductOptions = {
    sizes: unique(parts(sizes).map((part) => {
      const match = part.match(/^(.*?)\s*\+\s*\$?(\d+(?:\.\d{1,2})?)$/);
      return { name: clean(match ? match[1] : part), extra: match ? Number(match[2]) : 0 };
    })),
    colors: unique(parts(colors).map((part) => {
      const name = clean(part);
      const image = previous?.colors.find((c) => c.name === name)?.image;
      return image ? { name, image } : { name };
    })),
  };
  return hasOptions(next) ? next : null;
}
