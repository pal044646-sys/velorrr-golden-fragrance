import { describe, expect, it } from "vitest";
import { acceptsComboVariant, comboPrice, singleBottlePricing } from "@/lib/offers";

describe("combo offers", () => {
  it("any one fragrance costs ₹799", () => expect(comboPrice("one", [120000])).toBe(79900));
  it("any two fragrances cost ₹1499", () =>
    expect(comboPrice("two", [120000, 150000])).toBe(149900));
  it("all five: cheapest one is free", () =>
    expect(comboPrice("five", [100000, 120000, 130000, 140000, 150000])).toBe(540000));
  it("rejects wrong item counts", () => expect(comboPrice("two", [100000])).toBeNull());
  it("prices the three-bottle box and five-bottle trial pack as whole sets", () => {
    expect(comboPrice("box", [0, 0, 0])).toBe(90000);
    expect(comboPrice("trial", [0, 0, 0, 0, 0])).toBe(59900);
    expect(comboPrice("trial", [0, 0, 0])).toBeNull();
  });
  it("keeps set-only sizes out of the old offers and enforces the new set sizes", () => {
    expect(acceptsComboVariant("box", "30 ml", "royal-oud")).toBe(true);
    expect(acceptsComboVariant("trial", "10 ml", "royal-oud")).toBe(true);
    expect(acceptsComboVariant("trial", "10 ml", "new-fragrance")).toBe(false);
    expect(acceptsComboVariant("box", "10 ml", "royal-oud")).toBe(false);
    expect(acceptsComboVariant("two", "30 ml", "royal-oud")).toBe(false);
  });
  it("distinguishes a ₹550 single 30 ml bottle from the timed ₹349 offer", () => {
    expect(singleBottlePricing("30 ml", "royal-oud", 0, true)).toEqual({ unitPrice: 55000, cartOffer: false });
    expect(singleBottlePricing("30 ml", "royal-oud", 0)).toEqual({ unitPrice: 34900, cartOffer: true });
  });
  it("keeps other set bottles restricted and uses the stored price for retail bottles", () => {
    expect(singleBottlePricing("10 ml", "royal-oud", 0, true)).toBeNull();
    expect(singleBottlePricing("30 ml", "new-fragrance", 0, true)).toBeNull();
    expect(singleBottlePricing("50 ml", "royal-oud", 249900, true)).toBeNull();
    expect(singleBottlePricing("50 ml", "royal-oud", 249900)).toEqual({ unitPrice: 249900, cartOffer: false });
  });
});
