import { describe, expect, it } from "vitest";
import { comboPrice } from "@/lib/offers";

describe("combo offers", () => {
  it("any one fragrance costs ₹799", () => expect(comboPrice("one", [120000])).toBe(79900));
  it("any two fragrances cost ₹1499", () => expect(comboPrice("two", [120000, 150000])).toBe(149900));
  it("all five: cheapest one is free", () =>
    expect(comboPrice("five", [100000, 120000, 130000, 140000, 150000])).toBe(540000));
  it("rejects wrong item counts", () => expect(comboPrice("two", [100000])).toBeNull());
});
