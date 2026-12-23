import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { ComboCard } from "@/components/site/ComboCard";
import { CartProvider, useCart } from "@/lib/cart";
import type { ProductWithVariants } from "@/lib/store.functions";

it("adds exactly two eligible fragrances to the bag as one ₹1,499 Duo Pack", () => {
  const products = ["Rose", "Oud", "Ocean"].map((name) => ({
    name,
    slug: name,
    image_url: "asset:royal-oud",
    product_variants: ["30 ml", "50 ml"].map((size_label) => ({
      id: name + size_label, size_label, price_paise: 100000, stock: 4,
    })),
  })) as ProductWithVariants[];
  function Bag() {
    const { lines, open } = useCart();
    return open ? <output>{JSON.stringify(lines)}</output> : null;
  }
  render(<CartProvider><ComboCard type="two" products={products} /><Bag /></CartProvider>);
  const add = screen.getByRole("button", { name: "Add Duo Pack" });
  fireEvent.click(screen.getByRole("button", { name: /Rose/ }));
  expect(add).toBeDisabled();
  fireEvent.click(screen.getByRole("button", { name: /Oud/ }));
  expect(screen.getByRole("button", { name: /Ocean/ })).toBeDisabled();
  fireEvent.click(add);
  expect(JSON.parse(screen.getByRole("status").textContent!)).toMatchObject([{
    unitPrice: 149900,
    quantity: 1,
    combo: { type: "two", variantIds: ["Oud50 ml", "Rose50 ml"] },
  }]);
});
