import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Minus, Plus, Trash2 } from "lucide-react";
import { useCart } from "@/lib/cart";
import { SAMPLE_REGULAR_PRICE, SAMPLE_SIZE } from "@/lib/offers";
import { formatINR } from "@/lib/pricing";
import { resolveImage } from "@/lib/product-images";
import { productsQuery } from "@/lib/queries";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";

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
  const pouches = (products ?? []).flatMap((product) => {
    const variant = product.product_variants.find((v) => v.size_label === SAMPLE_SIZE);
    return variant ? [{ product, variant }] : [];
  });
  const subtotal = lines.reduce((s, l) => s + l.unitPrice * l.quantity, 0);
  const savings = lines.reduce(
    (s, l) =>
      l.sizeLabel === SAMPLE_SIZE
        ? s + Math.max(0, SAMPLE_REGULAR_PRICE - l.unitPrice) * l.quantity
        : s,
    0,
  );

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent
        aria-describedby={undefined}
        className="cart-drawer flex w-[calc(100%-1rem)] flex-col gap-0 bg-background p-0 text-foreground sm:max-w-lg [&>button]:text-primary-foreground [&>button]:focus:ring-primary-foreground"
      >
        <div className="border-b border-border bg-primary px-5 py-5 pr-14 text-primary-foreground">
          <SheetTitle className="flex items-center gap-3 font-display text-3xl leading-none">
            Your cart
            <span className="rounded-full bg-background px-2.5 py-1 font-sans text-xs text-primary">
              <span className="sr-only">Items in cart </span>
              {count}
            </span>
          </SheetTitle>
        </div>
        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
            <p className="text-muted-foreground">Your bag is empty.</p>
            <Button asChild variant="outline" className="text-primary hover:bg-background hover:text-primary/80" onClick={() => setOpen(false)}>
              <Link to="/shop">Discover fragrances</Link>
            </Button>
          </div>
        ) : (
          <>
            <div className="min-h-0 flex-1 overflow-y-auto">
              <ul className="divide-y divide-border px-5">
                {lines.map((l) => (
                  <li key={l.variantId} className="flex gap-4 py-4">
                    {l.sizeLabel === SAMPLE_SIZE ? (
                      <div
                        className="grid h-24 w-20 shrink-0 place-items-center"
                        aria-hidden="true"
                      >
                        <PouchArtwork name={l.name} />
                      </div>
                    ) : (
                      <img
                        src={l.image}
                        alt=""
                        className="h-24 w-20 shrink-0 object-cover"
                        loading="lazy"
                      />
                    )}
                    <div className="flex flex-1 flex-col gap-2">
                      <div className="flex justify-between gap-2">
                        <div>
                          <p className="font-display text-lg leading-tight">{l.name}</p>
                          <p className="text-xs text-muted-foreground">{l.sizeLabel}</p>
                        </div>
                        <div className="shrink-0 text-right text-sm font-semibold">
                          <p>{formatINR(l.unitPrice * l.quantity)}</p>
                          {l.sizeLabel === SAMPLE_SIZE && l.unitPrice < SAMPLE_REGULAR_PRICE && (
                            <p className="text-xs font-normal text-muted-foreground line-through">
                              {formatINR(SAMPLE_REGULAR_PRICE * l.quantity)}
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
              {pouches.length > 0 && (
                <section
                  aria-label="Lowest Price Ever"
                  className="border-y border-border bg-card py-4"
                >
                  <div className="mb-3 flex flex-wrap items-center gap-2 px-5">
                    <h2 className="font-display text-xl text-primary">Lowest Price Ever</h2>
                    <span className="border border-input px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-primary">
                      Limited Stock
                    </span>
                  </div>
                  <ul
                    tabIndex={0}
                    aria-label="Swipe to browse 3 ml perfume pouches"
                    className="flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-3"
                  >
                    {pouches.map(({ product, variant }) => {
                      const discount = Math.round(
                        (1 - variant.price_paise / SAMPLE_REGULAR_PRICE) * 100,
                      );
                      const limit = Math.min(variant.stock, 10);
                      const inCart = lines.find((l) => l.variantId === variant.id)?.quantity ?? 0;
                      return (
                        <li
                          key={variant.id}
                          className="flex w-36 shrink-0 snap-start flex-col border border-border bg-background p-2 sm:w-40"
                        >
                          <div className="grid h-24 place-items-center" aria-hidden="true">
                            <PouchArtwork name={product.name} />
                          </div>
                          <p className="mt-2 font-semibold">{product.name}</p>
                          <p className="text-xs text-muted-foreground">3 ml pouch</p>
                          <div className="mt-2 flex flex-wrap items-baseline gap-x-1.5 text-sm">
                            <strong>{formatINR(variant.price_paise)}</strong>
                            {discount > 0 && (
                              <>
                                <span className="text-xs text-muted-foreground line-through">
                                  {formatINR(SAMPLE_REGULAR_PRICE)}
                                </span>
                                <span className="text-xs font-bold text-success">
                                  {discount}% OFF
                                </span>
                              </>
                            )}
                          </div>
                          <Button
                            size="sm"
                            variant="outline"
                            className="mt-3 w-full text-primary hover:bg-background hover:text-primary/80"
                            aria-label={`Add ${product.name} 3 ml pouch`}
                            disabled={inCart >= limit}
                            onClick={() =>
                              add({
                                variantId: variant.id,
                                slug: product.slug,
                                name: product.name,
                                sizeLabel: variant.size_label,
                                unitPrice: variant.price_paise,
                                image: resolveImage(product.image_url),
                                quantity: 1,
                                stock: variant.stock,
                              })
                            }
                          >
                            {limit === 0
                              ? "Out of stock"
                              : inCart >= limit
                                ? "Limit reached"
                                : "Add pouch"}
                          </Button>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              )}
            </div>
            <div className="shrink-0 space-y-3 border-t border-border px-5 py-4">
              <div className="flex justify-between text-sm">
                <span className="font-semibold text-primary">Subtotal</span>
                <strong>{formatINR(subtotal)}</strong>
              </div>
              {savings > 0 && (
                <p className="text-right text-xs font-semibold text-success">
                  You save {formatINR(savings)}
                </p>
              )}
              <Button asChild variant="outline" className="w-full text-primary hover:bg-background hover:text-primary/80" size="lg" onClick={() => setOpen(false)}>
                <Link to="/cart">Proceed to checkout</Link>
              </Button>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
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
