// All money is integer paise (₹1 = 100 paise) to avoid rounding drift.

export type PricingSettings = {
  shipping_fee_paise: number;
  free_shipping_over_paise: number;
  tax_percent: number;
};

export type Totals = {
  subtotal: number;
  shipping: number;
  tax: number;
  total: number;
};

export function computeTotals(
  lines: { unitPrice: number; quantity: number }[],
  settings: PricingSettings,
): Totals {
  const subtotal = lines.reduce((sum, l) => sum + l.unitPrice * l.quantity, 0);
  const freeShipping =
    settings.free_shipping_over_paise > 0 && subtotal >= settings.free_shipping_over_paise;
  const shipping = subtotal === 0 || freeShipping ? 0 : settings.shipping_fee_paise;
  const tax = Math.round((subtotal * Number(settings.tax_percent || 0)) / 100);
  return { subtotal, shipping, tax, total: subtotal + shipping + tax };
}

export function formatINR(paise: number, minimumFractionDigits = 2) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits,
  }).format(paise / 100);
}
