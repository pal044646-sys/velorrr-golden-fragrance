import { describe, expect, it } from "vitest";
import { computeTotals } from "@/lib/pricing";

const base = { shipping_fee_paise: 9900, free_shipping_over_paise: 0, tax_percent: 0 };

describe("computeTotals", () => {
  it("adds the flat shipping fee to the subtotal", () => {
    const t = computeTotals([{ unitPrice: 249900, quantity: 2 }], base);
    expect(t).toEqual({ subtotal: 499800, shipping: 9900, tax: 0, total: 509700 });
  });

  it("waives shipping once the free-shipping threshold is reached", () => {
    const t = computeTotals([{ unitPrice: 399900, quantity: 1 }], {
      ...base,
      free_shipping_over_paise: 300000,
    });
    expect(t.shipping).toBe(0);
    expect(t.total).toBe(399900);
  });

  it("adds tax at the configured percentage", () => {
    const t = computeTotals([{ unitPrice: 100000, quantity: 1 }], { ...base, tax_percent: 18 });
    expect(t.tax).toBe(18000);
    expect(t.total).toBe(127900);
  });

  it("charges nothing for an empty cart", () => {
    expect(computeTotals([], base).total).toBe(0);
  });
});
