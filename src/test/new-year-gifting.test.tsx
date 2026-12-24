import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { NewYearGifting } from "@/components/site/NewYearGifting";
import { CartProvider, useCart } from "@/lib/cart";
import { COLLECTION_SLUGS } from "@/lib/offers";
import type { ProductWithVariants } from "@/lib/store.functions";

afterEach(() => {
  cleanup();
  localStorage.clear();
});

function setup(stock = 4, price = 249900) {
  const products = COLLECTION_SLUGS.map((slug) => ({
    slug,
    name: slug,
    short_description: slug + " notes",
    product_variants: ["30 ml", "50 ml"].map((size_label) => ({
      id: slug + size_label,
      size_label,
      price_paise: price,
      stock,
    })),
  })) as ProductWithVariants[];
  function Bag() {
    const { lines } = useCart();
    return <output>{JSON.stringify(lines)}</output>;
  }
  render(
    <CartProvider>
      <NewYearGifting products={products} />
      <Bag />
    </CartProvider>,
  );
}

it("shows two distinct gift sets per tab and adds the advertised pair at the Duo price", () => {
  setup();
  const images = new Set();
  for (const audience of ["Men", "Women", "Unisex"]) {
    fireEvent.mouseDown(screen.getByRole("tab", { name: audience }), { button: 0 });
    const cards = within(screen.getByRole("tabpanel", { name: audience })).getAllByRole("button");
    expect(cards).toHaveLength(2);
    for (const card of cards) {
      const photo = within(card).getByRole("img");
      images.add(photo.getAttribute("src"));
      expect(card).toHaveTextContent("70%");
      expect(card.querySelector("del")).toHaveTextContent("₹4,998");
      fireEvent.click(card);
      const details = within(screen.getByRole("dialog"));
      const names = photo.getAttribute("alt")!.split(" + ");
      expect(names).toHaveLength(2);
      for (const name of names) expect(details.getByText(name + " notes")).toBeVisible();
      fireEvent.click(details.getByRole("button", { name: "Add duo to bag" }));
      expect(JSON.parse(screen.getByRole("status").textContent!).at(-1)).toMatchObject({
        unitPrice: 149900,
        image: photo.getAttribute("src"),
        combo: { type: "two", variantIds: names.map((name) => name + "50 ml").sort() },
      });
    }
  }
  expect(images.size).toBe(6);
});

it("recalculates the badge from catalog prices and blocks sold-out sets", () => {
  setup(0, 100000);
  const card = screen.getAllByRole("button")[0];
  expect(card).toHaveTextContent("25%");
  fireEvent.click(card);
  expect(
    within(screen.getByRole("dialog")).getByRole("button", { name: "Out of stock" }),
  ).toBeDisabled();
});
