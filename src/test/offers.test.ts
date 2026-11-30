import { describe, expect, it } from "vitest";
import { acceptsComboVariant, comboPrice } from "@/lib/offers";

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
});
