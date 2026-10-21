// Combo offers. Prices in paise. Shown only on the /offers page.
export type ComboType = "one" | "two" | "five";

export const COMBOS: Record<ComboType, { title: string; count: number; blurb: string }> = {
  one: { title: "Single Signature", count: 1, blurb: "Any one fragrance for ₹799" },
  two: { title: "The Duo", count: 2, blurb: "Any two fragrances for ₹1,499" },
  five: { title: "The Full Collection", count: 5, blurb: "All five fragrances — pay for four, one is free" },
};

const FIXED: Partial<Record<ComboType, number>> = { one: 79900, two: 149900 };

/** Combo price from the regular prices of the chosen variants. Returns null if the selection is invalid. */
export function comboPrice(type: ComboType, prices: number[]): number | null {
  if (prices.length !== COMBOS[type].count) return null;
  const fixed = FIXED[type];
  if (fixed !== undefined) return fixed;
  const sum = prices.reduce((a, b) => a + b, 0);
  return sum - Math.min(...prices);
}
