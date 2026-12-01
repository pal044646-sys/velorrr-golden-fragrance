// Combo offers. Prices are in paise.
export const COMBO_TYPES = ["one", "two", "five", "box", "trial"] as const;
export type ComboType = (typeof COMBO_TYPES)[number];

export const COLLECTION_SLUGS: readonly string[] = [
  "royal-oud",
  "velvet-rose",
  "midnight-noir",
  "golden-aura",
  "ocean-veil",
];

export const BOX_DEFAULT_FRAGRANCES = [
  { slug: "velvet-rose", name: "Velvet Rose" },
  { slug: "royal-oud", name: "Royal Oud" },
  { slug: "midnight-noir", name: "Midnight Noir" },
] as const;

export const SAMPLE_SIZE = "3 ml";
export const SAMPLE_REGULAR_PRICE = 50000;
export const CART_OFFER_SIZE = "30 ml";
export const CART_OFFER_PRICE = 34900;
export const CART_OFFER_REGULAR_PRICE = 55000;
export const CART_OFFER_DURATION_MS = 30 * 60 * 1000;

export function isBundleSize(size: string) {
  return size === CART_OFFER_SIZE || size === "10 ml";
}

export function isRetailSize(size: string) {
  return !isBundleSize(size) && size !== SAMPLE_SIZE;
}

export function isCartOfferVariant(size: string, slug: string) {
  return size === CART_OFFER_SIZE && COLLECTION_SLUGS.includes(slug);
}

export function singleBottlePricing(size: string, slug: string, price: number, regular30ml = false) {
  if (isCartOfferVariant(size, slug)) {
    return {
      unitPrice: regular30ml ? CART_OFFER_REGULAR_PRICE : CART_OFFER_PRICE,
      cartOffer: !regular30ml,
    };
  }
  if (regular30ml || isBundleSize(size)) return null;
  return { unitPrice: price, cartOffer: false };
}

export function acceptsComboVariant(type: ComboType, size: string, slug: string) {
  if (type === "box") return isCartOfferVariant(size, slug);
  if (type === "trial") return size === "10 ml" && COLLECTION_SLUGS.includes(slug);
  return !isBundleSize(size) && size !== SAMPLE_SIZE;
}

export const COMBOS: Record<ComboType, { title: string; count: number; blurb: string }> = {
  one: { title: "Single Signature", count: 1, blurb: "Any one fragrance for ₹799" },
  two: { title: "The Duo", count: 2, blurb: "Any two fragrances for ₹1,499" },
  box: { title: "30 ml Combo Box", count: 3, blurb: "Choose three 30 ml fragrances" },
  trial: {
    title: "10 ml Trial Pack",
    count: 5,
    blurb: "All five fragrances in pencil-shaped 10 ml bottles",
  },
  five: {
    title: "The Full Collection",
    count: 5,
    blurb: "All five fragrances — pay for four, one is free",
  },
};

export const FIXED_COMBO_PRICES: Partial<Record<ComboType, number>> = {
  one: 79900,
  two: 149900,
  box: 90000,
  trial: 59900,
};

/** Combo price from the regular prices of the chosen variants. Returns null if the selection is invalid. */
export function comboPrice(type: ComboType, prices: number[]): number | null {
  if (prices.length !== COMBOS[type].count) return null;
  const fixed = FIXED_COMBO_PRICES[type];
  if (fixed !== undefined) return fixed;
  const sum = prices.reduce((a, b) => a + b, 0);
  return sum - Math.min(...prices);
}
