import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import closedGiftBoxArtwork from "@/assets/gift-box/closed-gift-box.jpg";
import giftBoxArtwork from "@/assets/gift-box/gift-box.jpg";
import { GiftBoxFragranceDetails } from "@/components/site/GiftBoxFragranceDetails";
import { GiftBoxPreview } from "@/components/site/GiftBoxPreview";
import { SingleFragranceRail } from "@/components/site/SingleFragranceRail";
import { useGiftBoxDrag } from "@/components/site/useGiftBoxDrag";
import { Button } from "@/components/ui/button";
import { cartQuantityForVariant, makeComboCartLine, useCart } from "@/lib/cart";
import { giftBoxBottles } from "@/lib/gift-box-images";
import { acceptsComboVariant, CART_OFFER_REGULAR_PRICE, COMBOS, FIXED_COMBO_PRICES } from "@/lib/offers";
import { formatINR } from "@/lib/pricing";
import { resolveImage } from "@/lib/product-images";
import { productsQuery } from "@/lib/queries";
import { SITE_ORIGIN } from "@/lib/site-url";
import type { ProductWithVariants, Variant } from "@/lib/store.functions";

const boxCount = COMBOS.box.count;
const boxPrice = FIXED_COMBO_PRICES.box!;
const bottleOrder = ["midnight-noir", "ocean-veil", "royal-oud", "velvet-rose", "golden-aura"];
const title = "Build Your 3-in-1 Perfume Combo Pack | Ittrafa";
const description = "Build an Ittrafa gift box with any three of our five fragrances in 30 ml bottles for ₹900.";

export const Route = createFileRoute("/gift-box")({
  loader: ({ context }) => context.queryClient.ensureQueryData(productsQuery()),
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:image", content: new URL(giftBoxArtwork, SITE_ORIGIN).href },
    ],
  }),
  component: GiftBoxPage,
});

type BoxFragrance = { p: ProductWithVariants; v: Variant };

function GiftBoxPage() {
  const { data: products } = useSuspenseQuery(productsQuery());
  const cart = useCart();
  const [selection, setSelection] = useState<(string | null)[]>(
    () => Array.from({ length: boxCount }, () => null),
  );
  const [preferredSlot, setPreferredSlot] = useState<number | null>(null);
  const fragrances = bottleOrder.flatMap((slug) => {
    const p = products.find((product) => product.slug === slug);
    const v = p?.product_variants.find((variant) => acceptsComboVariant("box", variant.size_label, slug));
    return p && v ? [{ p, v }] : [];
  });
  const slots = selection.map((slug) => fragrances.find(({ p }) => p.slug === slug) ?? null);
  const chosen = slots.filter((slot) => slot !== null);
  const firstEmpty = slots.indexOf(null);
  const activeSlot = preferredSlot ?? Math.max(0, firstEmpty);
  const available = ({ v }: BoxFragrance) => v.stock - cartQuantityForVariant(cart.lines, v.id);
  const singleQuantity = ({ v }: BoxFragrance) =>
    cart.lines.find((line) => line.variantId === v.id && line.regular30ml)?.quantity ?? 0;
  const canAddSingle = (item: BoxFragrance) => available(item) > 0 && singleQuantity(item) < 10;
  const singleBottles = fragrances.map((item) => ({
    slug: item.p.slug,
    name: item.p.name,
    image_url: item.p.image_url,
    canAdd: canAddSingle(item),
  }));
  const giftLine = makeComboCartLine("box", chosen, giftBoxArtwork);
  const boxLimitReached = !!giftLine && cart.lines.some(
    (line) => line.variantId === giftLine.variantId && line.quantity >= 10,
  );
  const canAddBox = !!giftLine && !boxLimitReached && chosen.every((item) => available(item) > 0);
  const drag = useGiftBoxDrag(activeSlot, (slug, index) => {
    const item = fragrances.find(({ p }) => p.slug === slug);
    if (item) placeBottle(item, index);
  });
  const draggedBottle = drag.dragging ? giftBoxBottles[drag.dragging.slug] : undefined;

  function tapSlot(index: number) {
    setPreferredSlot(index);
    if (selection[index] !== null) {
      setSelection((current) => current.map((slug, slot) => slot === index ? null : slug));
    }
  }

  function placeBottle(item: BoxFragrance, index: number) {
    if (available(item) <= 0) return;
    setSelection((current) => current.includes(item.p.slug)
      ? current
      : current.map((slug, slot) => slot === index ? item.p.slug : slug));
    setPreferredSlot(null);
  }

  function addBox() {
    if (!giftLine || !canAddBox) return;
    cart.add(giftLine);
    cart.setOpen(true);
  }

  function addSingle(slug: string) {
    const item = fragrances.find(({ p }) => p.slug === slug);
    if (!item || !canAddSingle(item)) return;
    const { p, v } = item;
    cart.add({
      variantId: v.id,
      slug: p.slug,
      name: p.name,
      image: resolveImage(p.image_url),
      sizeLabel: v.size_label,
      unitPrice: CART_OFFER_REGULAR_PRICE,
      quantity: 1,
      stock: available(item) + singleQuantity(item),
      regular30ml: true,
    });
    cart.setOpen(true);
  }

  return (
    <div className="light-surface bg-background pb-16 text-foreground">
      <div className="mx-auto max-w-7xl px-3 sm:px-5 md:px-8">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 py-3 text-xs text-muted-foreground md:py-4">
          <Link to="/" className="hover:text-primary">Home</Link>
          <span aria-hidden="true">/</span>
          <Link to="/offers" className="hover:text-primary">Offers</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page" className="font-semibold text-foreground">3-in-1 Combo Pack</span>
        </nav>
        <header className="border-t border-border py-5 md:pt-8 md:pb-7">
          <p className="eyebrow text-primary">3 × 30 ml perfumes</p>
          <h1 className="mt-1 text-4xl leading-[0.96] font-bold md:text-6xl">Build your 3-in-1 Combo Pack</h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground md:text-base">
            Tap a bottle to move it between the strip and the box. Tap a selected name to see its photos and notes.
          </p>
        </header>

        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] lg:gap-8">
          <div className="min-w-0">
            <div className="grid grid-cols-[minmax(0,1fr)_2.75rem] items-start gap-1.5 sm:grid-cols-[minmax(0,1fr)_3.5rem] sm:gap-2">
              <div className="min-w-0 overflow-hidden rounded-md border border-border">
                <GiftBoxPreview
                  slots={slots.map((item) => item?.p ?? null)}
                  activeSlot={chosen.length || preferredSlot !== null ? activeSlot : undefined}
                  onSelectSlot={tapSlot}
                  dragActive={!!drag.dragging}
                  dropSlot={drag.dragging?.slot}
                />
              </div>
              <ol aria-label="Perfume bottles beside the box" className="grid content-between gap-1 self-stretch">
                {fragrances.map((item) => {
                  const { p } = item;
                  const inBox = selection.includes(p.slug);
                  const inStock = available(item) > 0;
                  const bottle = giftBoxBottles[p.slug] ?? resolveImage(p.image_url);
                  return (
                    <li key={p.id} className="aspect-square min-w-0">
                      {inBox ? (
                        <span aria-hidden="true" className="block size-full rounded-md border border-dashed border-border bg-muted/50" />
                      ) : (
                        <button
                          type="button"
                          title={inStock ? p.name : `${p.name} is out of stock`}
                          aria-label={`Place ${p.name} in the box`}
                          data-gift-box-source={p.slug}
                          disabled={!inStock}
                          className="grid size-full touch-none cursor-pointer select-none place-items-center overflow-hidden rounded-md border border-border bg-card p-0.5 hover:border-primary disabled:cursor-default disabled:opacity-45"
                          onPointerDown={(event) => drag.start(event, p.slug)}
                          onClick={(event) => {
                            if (event.detail !== 0 && drag.consumeDragClick()) return;
                            placeBottle(item, activeSlot);
                            if (event.detail === 0) {
                              requestAnimationFrame(() => {
                                document.querySelector<HTMLButtonElement>(`[data-gift-box-slot="${activeSlot}"]`)?.focus({ preventScroll: true });
                              });
                            }
                          }}
                        >
                          <img src={bottle} alt="" draggable={false} decoding="async" className="pointer-events-none h-full w-full min-h-0 object-contain" />
                        </button>
                      )}
                    </li>
                  );
                })}
              </ol>
            </div>
            <p role="status" className="mt-2 text-sm font-bold text-primary">
              {chosen.length} of {boxCount} picked
              {preferredSlot !== null && ` · Slot ${preferredSlot + 1} selected`}
            </p>
          </div>

          <section aria-labelledby="chosen-fragrances" className="min-w-0 overflow-hidden rounded-md border border-border bg-card">
            <h2 id="chosen-fragrances" className="bg-offer-band px-4 py-3 text-2xl leading-none font-bold text-offer-foreground md:px-5">Inside your box</h2>
            {chosen.length > 0 && (
              <ol className="divide-y divide-border px-4 md:px-5">
                {chosen.map((item) => (
                  <li key={item.p.id}>
                    <GiftBoxFragranceDetails product={item.p} bottles={singleBottles} onAddSingle={addSingle} />
                    {available(item) <= 0 && <p className="pb-3 text-xs font-bold text-destructive">Unavailable for another box</p>}
                  </li>
                ))}
              </ol>
            )}
            <div className="border-t border-border bg-highlight-soft p-4 md:p-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="text-3xl leading-none font-extrabold tabular-nums">
                  {formatINR(boxPrice, 0)}
                  <span className="ml-2 text-xs font-semibold text-muted-foreground">{boxCount} × 30 ml</span>
                </p>
                <p className="text-sm font-extrabold text-success">Save {formatINR(boxCount * CART_OFFER_REGULAR_PRICE - boxPrice, 0)}</p>
              </div>
              {boxLimitReached && <p role="status" className="mt-2 text-xs font-semibold">You have reached the limit for this box.</p>}
              <Button variant="buy" size="lg" className="mt-3 hidden w-full md:inline-flex" disabled={!canAddBox} onClick={addBox}>
                Add Combo Pack to cart
              </Button>
            </div>
          </section>
        </div>
        <figure id="gift-box-catalog" aria-labelledby="gift-box-catalog-title" className="mt-5 grid overflow-hidden rounded-md border border-border bg-offer-band text-offer-foreground md:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] lg:mt-8">
          <img
            src={closedGiftBoxArtwork}
            alt="Closed red Ittrafa gift box with gold lettering and a satin ribbon"
            width={1200}
            height={800}
            loading="lazy"
            decoding="async"
            className="block aspect-[3/2] w-full object-cover md:aspect-[16/10]"
          />
          <figcaption className="grid place-items-center px-5 py-6 text-center md:p-8">
            <h2 id="gift-box-catalog-title" className="font-display text-4xl leading-none font-semibold text-balance lg:text-6xl">
              The Art of Fragrance
            </h2>
          </figcaption>
        </figure>
        {singleBottles.length > 0 && (
          <div id="single-bottles" className="mt-5 min-w-0 scroll-mt-28 overflow-hidden rounded-md border-x border-b border-border lg:mt-8">
            <SingleFragranceRail bottles={singleBottles} onAdd={addSingle} />
          </div>
        )}
      </div>

      {drag.dragging && draggedBottle && (
        <img
          aria-hidden="true"
          alt=""
          src={draggedBottle}
          style={{ left: drag.dragging.x, top: drag.dragging.y }}
          className="pointer-events-none fixed z-[60] h-20 w-12 -translate-x-1/2 -translate-y-1/2 object-contain drop-shadow-lg"
        />
      )}

      <aside data-product-purchase-bar aria-label="Purchase your Combo Pack" className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-card px-4 pb-[env(safe-area-inset-bottom)] shadow-md md:hidden">
        <div className="flex h-[var(--mobile-nav-height)] items-center justify-between gap-3">
          <div className="shrink-0">
            <p className="text-lg leading-tight font-extrabold">{formatINR(boxPrice, 0)}</p>
            <p className="text-[11px] font-semibold text-muted-foreground">{chosen.length} of {boxCount} picked</p>
          </div>
          <Button variant="buy" size="lg" className="flex-1 font-bold" disabled={!canAddBox} onClick={addBox}>
            Add Combo Pack to cart
          </Button>
        </div>
      </aside>
    </div>
  );
}
