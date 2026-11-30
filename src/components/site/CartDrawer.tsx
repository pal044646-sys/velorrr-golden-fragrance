import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Minus, Plus, Trash2 } from "lucide-react";
import { useCart, useCartOfferCountdown, type CartLine } from "@/lib/cart";
import {
  CART_OFFER_PRICE,
  CART_OFFER_REGULAR_PRICE,
  CART_OFFER_SIZE,
  SAMPLE_REGULAR_PRICE,
  SAMPLE_SIZE,
  isCartOfferVariant,
} from "@/lib/offers";
import { formatINR } from "@/lib/pricing";
import { resolveImage } from "@/lib/product-images";
import { productsQuery } from "@/lib/queries";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import phonePeLogo from "@/assets/payments/phonepe.png";
import googlePayLogo from "@/assets/payments/google-pay.png";
import paytmLogo from "@/assets/payments/paytm.png";

const cartOfferDiscount = Math.floor((1 - CART_OFFER_PRICE / CART_OFFER_REGULAR_PRICE) * 100);

const paymentMarks = [
  { name: "Paytm", src: paytmLogo, size: 24 },
  { name: "PhonePe", src: phonePeLogo, size: 32 },
  { name: "Google Pay", src: googlePayLogo, size: 20 },
];

export function QtyStepper({
  value,
  max,
  onChange,
}: {
  value: number;
  max: number;
  onChange: (n: number) => void;
}) {
  return (
    <div className="inline-flex items-center border border-border">
      <button
        aria-label="Decrease quantity"
        className="p-2 hover:text-primary disabled:opacity-40"
        disabled={value <= 1}
        onClick={() => onChange(value - 1)}
      >
        <Minus className="h-3 w-3" />
      </button>
      <span className="w-8 text-center text-sm" aria-live="polite">
        {value}
      </span>
      <button
        aria-label="Increase quantity"
        className="p-2 hover:text-primary disabled:opacity-40"
        disabled={value >= Math.min(max, 10)}
        onClick={() => onChange(value + 1)}
      >
        <Plus className="h-3 w-3" />
      </button>
    </div>
  );
}

export function CartDrawer() {
  const { add, count, lines, open, setOpen, setQuantity, remove } = useCart();
  const { data: products } = useQuery({ ...productsQuery(), enabled: open && count > 0 });
  const variantPrices = new Map(
    (products ?? []).flatMap((product) =>
      product.product_variants.map((variant) => [variant.id, variant.price_paise] as const),
    ),
  );
  const cartOffers = (products ?? []).flatMap((product) => {
    const variant = product.product_variants.find((v) =>
      isCartOfferVariant(v.size_label, product.slug),
    );
    return variant ? [{ product, variant }] : [];
  });
  const hasCartOffer = lines.some(
    (line) => !line.combo && isCartOfferVariant(line.sizeLabel, line.slug),
  );
  const { seconds, unavailable } = useCartOfferCountdown(
    open && count > 0 && (hasCartOffer || cartOffers.some(({ variant }) => variant.stock > 0)),
  );
  const offerActive = seconds !== null && seconds > 0;
  const offerTime =
    seconds === null
      ? unavailable
        ? "Unavailable"
        : "Starting…"
      : `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
  const pricedLines = lines.map((line) => ({
    line,
    reference: cartReferencePrice(line, variantPrices),
  }));
  const subtotal = lines.reduce((s, l) => s + l.unitPrice * l.quantity, 0);
  const savings = pricedLines.reduce(
    (sum, { line, reference }) => sum + Math.max(0, reference - line.unitPrice) * line.quantity,
    0,
  );

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent
        aria-describedby={undefined}
        className="cart-drawer flex max-h-dvh w-[calc(100%-1rem)] flex-col gap-0 bg-background p-0 text-foreground sm:max-w-lg [&>button]:text-primary"
      >
        <div className="shrink-0 border-b border-border bg-background px-5 py-5 pr-14 [@media(max-height:650px)]:py-3">
          <SheetTitle className="flex items-center gap-3 font-display text-3xl leading-none">
            Your cart
            <span className="rounded-full bg-primary px-2.5 py-1 font-sans text-xs text-primary-foreground">
              <span className="sr-only">Items in cart </span>
              {count}
            </span>
          </SheetTitle>
        </div>
        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
            <p className="text-muted-foreground">Your bag is empty.</p>
            <Button
              asChild
              variant="outline"
              className="text-primary hover:bg-background hover:text-primary/80"
              onClick={() => setOpen(false)}
            >
              <Link to="/shop">Discover fragrances</Link>
            </Button>
          </div>
        ) : (
          <>
            <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto">
              <ul
                aria-label="Items in your cart"
                className="min-h-28 divide-y divide-border overflow-y-auto px-5"
              >
                {pricedLines.map(({ line: l, reference }) => (
                  <li
                    key={l.variantId}
                    className="flex gap-4 py-3 max-[360px]:gap-2.5 max-[360px]:py-2.5"
                  >
                    {l.sizeLabel === SAMPLE_SIZE ? (
                      <div
                        className="grid h-24 w-20 shrink-0 place-items-center max-[360px]:h-20 max-[360px]:w-16"
                        aria-hidden="true"
                      >
                        <PouchArtwork name={l.name} />
                      </div>
                    ) : (
                      <img
                        src={l.image}
                        alt=""
                        className="h-24 w-20 shrink-0 object-cover max-[360px]:h-20 max-[360px]:w-16"
                        loading="lazy"
                      />
                    )}
                    <div className="flex min-w-0 flex-1 flex-col gap-2 max-[360px]:gap-1.5">
                      <div className="flex justify-between gap-2">
                        <div className="min-w-0">
                          <p
                            title={l.name}
                            className="font-display text-lg leading-tight max-[360px]:line-clamp-2 max-[360px]:text-base"
                          >
                            {l.name}
                          </p>
                          <p className="text-xs text-muted-foreground">{l.sizeLabel}</p>
                        </div>
                        <div className="max-w-[48%] shrink-0 text-right text-sm font-semibold">
                          <p className="flex flex-wrap items-baseline justify-end gap-x-1.5">
                            <strong>{formatINR(l.unitPrice * l.quantity)}</strong>
                            {reference > l.unitPrice && (
                              <del className="text-xs font-normal text-muted-foreground">
                                {formatINR(reference * l.quantity)}
                              </del>
                            )}
                          </p>
                          {reference > l.unitPrice && (
                            <p className="mt-1 text-xs font-bold text-success">
                              {Math.floor((1 - l.unitPrice / reference) * 100)}% OFF
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <QtyStepper
                          value={l.quantity}
                          max={l.stock}
                          onChange={(n) => setQuantity(l.variantId, n)}
                        />
                        <button
                          aria-label={`Remove ${l.name}`}
                          onClick={() => remove(l.variantId)}
                          className="p-2 text-muted-foreground hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
              {cartOffers.length > 0 && (
                <section
                  aria-labelledby="cart-offers-heading"
                  className="mt-auto shrink-0 border-y border-border bg-cart-offer py-2.5 [@media(max-height:650px)]:py-2"
                >
                  <div className="mb-2 flex flex-wrap items-center gap-2 px-5">
                    <h2
                      id="cart-offers-heading"
                      className="font-display text-xl font-bold text-cart-offer-foreground"
                    >
                      Lowest Price Ever
                    </h2>
                    <span className="rounded-sm bg-primary px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-primary-foreground">
                      Limited Time
                    </span>
                  </div>
                  <ul
                    tabIndex={0}
                    aria-label="Swipe to browse 30 ml perfume offers"
                    className="flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto px-5 pb-1 [scrollbar-width:thin]"
                  >
                    {cartOffers.map(({ product, variant }) => {
                      const bundled = lines.reduce(
                        (quantity, line) =>
                          quantity +
                          (line.combo?.variantIds.includes(variant.id) ? line.quantity : 0),
                        0,
                      );
                      const limit = Math.min(10, Math.max(0, variant.stock - bundled));
                      const inCart = lines.find((l) => l.variantId === variant.id)?.quantity ?? 0;
                      const image = resolveImage(product.image_url);
                      return (
                        <li
                          key={variant.id}
                          className="flex w-2/5 max-w-40 shrink-0 snap-start flex-col overflow-hidden rounded-sm border border-border bg-background"
                        >
                          <div className="relative bg-media">
                            <img
                              src={image}
                              alt=""
                              className="aspect-[6/5] w-full object-cover [@media(max-height:700px)]:max-h-[11dvh] [@media(max-height:700px)]:object-contain"
                              loading="lazy"
                            />
                            {variant.stock > 0 && (
                              <span
                                role="timer"
                                aria-label="Time left for offer"
                                className="absolute left-1 top-1 rounded-full bg-primary px-1.5 py-0.5 text-[10px] font-bold text-primary-foreground tabular-nums"
                              >
                                {offerTime}
                              </span>
                            )}
                          </div>
                          <div className="flex flex-1 flex-col gap-1.5 p-2 max-[360px]:px-1.5 sm:px-3">
                            <p className="text-sm font-bold leading-tight max-[360px]:text-xs">
                              {product.name}
                            </p>
                            <div className="mt-auto">
                              <div className="flex flex-wrap items-baseline gap-x-1.5">
                                <strong className="text-sm leading-tight text-primary">
                                  {formatINR(CART_OFFER_PRICE, 0)}
                                </strong>
                                <del className="text-[11px] leading-tight text-muted-foreground">
                                  {formatINR(CART_OFFER_REGULAR_PRICE, 0)}
                                </del>
                              </div>
                              <div className="flex flex-wrap items-baseline justify-between gap-x-1 text-[10px] leading-tight">
                                <span className="whitespace-nowrap text-muted-foreground">
                                  {CART_OFFER_SIZE}
                                </span>
                                <span className="font-bold whitespace-nowrap text-success">
                                  {cartOfferDiscount}% OFF
                                </span>
                              </div>
                            </div>
                            <Button
                              size="sm"
                              className="w-full bg-price-strip px-2 text-price-foreground hover:bg-price-strip/90 sm:px-3"
                              aria-label={`Add ${product.name} 30 ml perfume`}
                              disabled={!offerActive || inCart >= limit}
                              onClick={() =>
                                add({
                                  variantId: variant.id,
                                  slug: product.slug,
                                  name: product.name,
                                  sizeLabel: variant.size_label,
                                  unitPrice: CART_OFFER_PRICE,
                                  image,
                                  quantity: 1,
                                  stock: limit,
                                })
                              }
                            >
                              {limit === 0
                                ? "Out of stock"
                                : seconds === 0
                                  ? "Offer ended"
                                  : inCart >= limit
                                    ? "Limit reached"
                                    : "Add to cart"}
                            </Button>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              )}
            </div>
            <div className="shrink-0 space-y-3 border-t border-border px-5 py-4 [@media(max-height:650px)]:space-y-2 [@media(max-height:650px)]:py-2.5">
              <dl className="grid grid-cols-2 items-end gap-x-3 text-xl leading-tight font-bold tabular-nums sm:text-2xl">
                <div className="min-w-0 text-cart-checkout-foreground">
                  <dt className="text-sm font-semibold">Total</dt>
                  <dd className="wrap-anywhere">{formatINR(subtotal)}</dd>
                </div>
                {savings > 0 && (
                  <div className="min-w-0 text-right text-success">
                    <dt className="text-sm font-semibold">You save</dt>
                    <dd className="wrap-anywhere">{formatINR(savings)}</dd>
                  </div>
                )}
              </dl>
              {hasCartOffer && (seconds === 0 || unavailable) && (
                <p role="status" className="text-xs text-primary">
                  The 30 ml cart offer has ended. Remove expired items to continue.
                </p>
              )}
              <div className="space-y-2">
                <Button
                  asChild
                  size="lg"
                  className="h-auto min-h-12 w-full justify-between gap-2 whitespace-normal bg-cart-checkout px-3 py-2 text-left font-bold text-cart-checkout-foreground hover:bg-cart-checkout/90"
                  onClick={() => setOpen(false)}
                >
                  <Link to="/cart">
                    <span>Proceed to Checkout</span>
                    <span aria-hidden="true" className="flex shrink-0 items-center -space-x-1">
                      {paymentMarks.map(({ name, src, size }) => (
                        <span
                          key={name}
                          className="grid size-8 shrink-0 place-items-center overflow-hidden rounded-full bg-background ring-1 ring-background"
                        >
                          <img src={src} alt={name} width={size} height={size} />
                        </span>
                      ))}
                    </span>
                  </Link>
                </Button>
                <p className="text-center text-[0.625rem] leading-tight text-cart-footer-note">
                  Secure Payments{" "}
                  <span aria-hidden="true" className="mx-1">·</span>{" "}
                  Made in India{" "}
                  <span aria-hidden="true" className="mx-1">·</span>{" "}
                  Easy Returns
                </p>
              </div>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}

function cartReferencePrice(line: CartLine, prices: ReadonlyMap<string, number>): number {
  if (!line.combo) {
    if (line.sizeLabel === SAMPLE_SIZE) return SAMPLE_REGULAR_PRICE;
    if (line.unitPrice === CART_OFFER_PRICE && isCartOfferVariant(line.sizeLabel, line.slug)) {
      return CART_OFFER_REGULAR_PRICE;
    }
    return 0;
  }
  if (line.referenceUnitPrice !== undefined) return line.referenceUnitPrice;
  const basePrices = line.combo.variantIds.map((id) => prices.get(id) ?? 0);
  return basePrices.every((price) => price > 0)
    ? basePrices.reduce((sum, price) => sum + price, 0)
    : 0;
}

function PouchArtwork({ name }: { name: string }) {
  return (
    <span className="flex h-16 w-12 -rotate-6 flex-col items-center justify-center border-y-4 border-double border-primary-foreground/40 bg-primary px-1 text-center text-primary-foreground shadow-md">
      <span className="font-display text-[8px] tracking-widest">ITTRAFA</span>
      <span className="mt-1 text-[7px] leading-tight">{name}</span>
      <span className="mt-1 text-[7px]">3 ml</span>
    </span>
  );
}
