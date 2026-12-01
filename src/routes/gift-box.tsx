import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Check, ChevronDown, Gift, Grip, Plus } from "lucide-react";
import { useState } from "react";
import giftBoxArtwork from "@/assets/gift-box/gift-box.jpg";
import { GiftBoxPreview } from "@/components/site/GiftBoxPreview";
import { useGiftBoxDrag } from "@/components/site/useGiftBoxDrag";
import { Button } from "@/components/ui/button";
import { cartQuantityForVariant, makeComboCartLine, useCart } from "@/lib/cart";
import { giftBoxBottles } from "@/lib/gift-box-images";
import {
  acceptsComboVariant,
  BOX_DEFAULT_FRAGRANCES,
  CART_OFFER_REGULAR_PRICE,
  COMBOS,
  FIXED_COMBO_PRICES,
} from "@/lib/offers";
import { formatINR } from "@/lib/pricing";
import { resolveImage } from "@/lib/product-images";
import { productsQuery } from "@/lib/queries";
import { SITE_ORIGIN } from "@/lib/site-url";
import type { ProductWithVariants, Variant } from "@/lib/store.functions";

const boxCount = COMBOS.box.count;
const boxPrice = FIXED_COMBO_PRICES.box!;
const singlePrice = formatINR(CART_OFFER_REGULAR_PRICE, 0);
const title = "Build Your 3-in-1 Perfume Gift Box | Ittrafa";
const description = "Pick any three Ittrafa fragrances in 30 ml bottles for ₹900. Start with Velvet Rose, Royal Oud and Midnight Noir, or create your own set.";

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
  const [selection, setSelection] = useState<string[]>(
    () => BOX_DEFAULT_FRAGRANCES.map(({ slug }) => slug),
  );
  const [activeSlot, setActiveSlot] = useState(0);
  const fragrances = products.flatMap((p) => {
    const v = p.product_variants.find((variant) => acceptsComboVariant("box", variant.size_label, p.slug));
    return v ? [{ p, v }] : [];
  });
  const slots = selection.map((slug) => fragrances.find(({ p }) => p.slug === slug) ?? null);
  const chosen = slots.filter((slot) => slot !== null);
  const preview = slots.map((item) => item?.p ?? null);
  const available = ({ v }: BoxFragrance) => v.stock - cartQuantityForVariant(cart.lines, v.id);
  const giftLine = makeComboCartLine("box", chosen, giftBoxArtwork);
  const boxLimitReached = !!giftLine && cart.lines.some(
    (line) => line.variantId === giftLine.variantId && line.quantity >= 10,
  );
  const canAddBox = !!giftLine && !boxLimitReached && chosen.every((item) => available(item) > 0);
  const boxStatus = boxLimitReached
    ? "You have reached the limit for this box."
    : chosen.length < boxCount
      ? `Choose ${boxCount - chosen.length} more ${boxCount - chosen.length === 1 ? "fragrance" : "fragrances"}.`
      : canAddBox ? "Your gift box is ready." : "Swap any unavailable fragrance to finish your box.";

  const drag = useGiftBoxDrag(activeSlot, (slug, index) => {
    const item = fragrances.find(({ p }) => p.slug === slug);
    if (item) placeFragrance(item, index);
  });
  const draggedBottle = drag.dragging ? giftBoxBottles[drag.dragging.slug] : undefined;

  function selectSlot(index: number) {
    setActiveSlot(index);
    document.getElementById("gift-box-choices")?.scrollIntoView({ block: "start" });
  }

  function placeFragrance(item: BoxFragrance, index: number) {
    const previousSlot = selection.indexOf(item.p.slug);
    if (previousSlot === index || (previousSlot === -1 && available(item) <= 0)) return;
    setSelection((current) => {
      const next = [...current];
      const source = next.indexOf(item.p.slug);
      if (source >= 0) next[source] = next[index];
      next[index] = item.p.slug;
      return next;
    });
    setActiveSlot((index + 1) % boxCount);
    document.getElementById("gift-box-preview")?.scrollIntoView({ block: "start" });
  }

  function addBox() {
    if (!giftLine || !canAddBox) return;
    cart.add(giftLine);
    cart.setOpen(true);
  }

  function addSingle(item: BoxFragrance) {
    if (available(item) <= 0) return;
    const { p, v } = item;
    const quantity = cart.lines.find((line) => line.variantId === v.id && line.regular30ml)?.quantity ?? 0;
    if (quantity >= 10) return;
    cart.add({
      variantId: v.id,
      slug: p.slug,
      name: p.name,
      image: resolveImage(p.image_url),
      sizeLabel: v.size_label,
      unitPrice: CART_OFFER_REGULAR_PRICE,
      quantity: 1,
      stock: available(item) + quantity,
      regular30ml: true,
    });
    cart.setOpen(true);
  }

  return (
    <div className="light-surface bg-background pb-16 text-foreground">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 py-3 text-xs text-muted-foreground md:py-4">
          <Link to="/" className="hover:text-primary">Home</Link>
          <span aria-hidden="true">/</span>
          <Link to="/offers" className="hover:text-primary">Offers</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page" className="font-semibold text-foreground">3-in-1 Gift Box</span>
        </nav>
        <header className="border-t border-border pt-5 pb-5 md:pt-8 md:pb-7">
          <p className="eyebrow text-primary">3 × 30 ml perfumes</p>
          <h1 className="mt-1 text-4xl leading-[0.96] font-bold md:text-6xl">
            Build your 3-in-1 Gift Box
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground md:text-base">
            Choose any three of our five fragrances. Drag a bottle into the box or tap a slot to swap it.
          </p>
        </header>

        <div className="grid gap-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:gap-8">
          <div id="gift-box-preview" className="min-w-0 scroll-mt-28 self-start overflow-hidden rounded-md border border-border lg:col-start-1 lg:row-start-1">
            <GiftBoxPreview
              slots={preview}
              activeSlot={activeSlot}
              onSelectSlot={selectSlot}
              dragActive={!!drag.dragging}
              dropSlot={drag.dragging?.slot}
            />
            <ol aria-label="Bottles in your gift box" className="grid grid-cols-3 divide-x divide-border border-t border-border bg-card text-center">
              {slots.map((item, index) => (
                <li key={index} className="min-w-0 px-2 py-2.5 text-xs font-bold sm:text-sm">
                  {item ? (
                    <Link to="/product/$slug" params={{ slug: item.p.slug }} className="hover:text-primary">{item.p.name}</Link>
                  ) : <span className="text-muted-foreground">Slot {index + 1}</span>}
                </li>
              ))}
            </ol>
            <div className="flex flex-wrap items-center justify-between gap-1 border-t border-border bg-highlight-soft px-3 py-2.5 text-xs sm:px-4 sm:text-sm">
              <span className="font-bold text-primary" aria-live="polite">{chosen.length} of {boxCount} fragrances in your box</span>
              <a href="#gift-box-choices" className="font-semibold text-foreground underline underline-offset-4">
                Choose fragrances
              </a>
            </div>
          </div>

          <section id="gift-box-choices" aria-labelledby="choose-fragrances" className="scroll-mt-28 border-t border-border pt-5 lg:col-span-2 lg:row-start-2">
            <div className="mb-4">
              <h2 id="choose-fragrances" className="text-3xl font-bold md:text-4xl">Choose your fragrances</h2>
              <p className="mt-1 text-sm text-muted-foreground" aria-live="polite">
                {slots[activeSlot] ? `Choose a scent to replace ${slots[activeSlot].p.name}.` : `Choose a scent for slot ${activeSlot + 1}.`}
              </p>
              <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                <Grip aria-hidden="true" className="size-4 text-primary" /> Hold the grip and drag a bottle into any slot.
              </p>
            </div>
            <div className="grid grid-cols-2 items-start gap-3 sm:grid-cols-3 md:gap-4 lg:grid-cols-5">
              {fragrances.map((item) => {
                const position = selection.indexOf(item.p.slug);
                const singleQuantity = cart.lines.find((line) => line.variantId === item.v.id && line.regular30ml)?.quantity ?? 0;
                const inStock = available(item) > 0;
                return (
                  <FragranceChoice
                    key={item.p.id}
                    item={item}
                    position={position}
                    inStock={inStock}
                    canAddSingle={inStock && singleQuantity < 10}
                    drag={drag}
                    onChoose={() => placeFragrance(item, activeSlot)}
                    onAddSingle={() => addSingle(item)}
                  />
                );
              })}
            </div>
          </section>

          <section aria-labelledby="chosen-fragrances" className="min-w-0 self-start overflow-hidden rounded-md border border-border bg-card lg:col-start-2 lg:row-start-1">
            <div className="flex items-center justify-between gap-3 bg-offer-band px-4 py-3 text-offer-foreground md:px-5">
              <h2 id="chosen-fragrances" className="text-2xl leading-none font-bold">Inside your box</h2>
              <Gift aria-hidden="true" className="size-5 shrink-0" />
            </div>
            <ol className="divide-y divide-border px-4 md:px-5">
              {slots.map((item, index) => (
                <li key={index} className="flex items-start gap-3 py-3.5">
                  <span aria-hidden="true" className="grid size-6 shrink-0 place-items-center rounded-full bg-highlight-soft text-xs font-extrabold text-primary">{index + 1}</span>
                  <div className="min-w-0 flex-1">
                    {item ? (
                      <>
                        <Link to="/product/$slug" params={{ slug: item.p.slug }} className="text-sm font-extrabold hover:text-primary">
                          {item.p.name}
                        </Link>
                        <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{item.p.short_description}</p>
                        {available(item) <= 0 && <p className="mt-0.5 text-xs font-bold text-destructive">Unavailable for another box</p>}
                      </>
                    ) : <p className="text-sm font-semibold text-muted-foreground">Choose a fragrance</p>}
                  </div>
                  <button
                    type="button"
                    aria-label={item ? `Swap ${item.p.name}` : `Fill slot ${index + 1}`}
                    onClick={() => selectSlot(index)}
                    className="shrink-0 rounded-sm border border-border px-2.5 py-1.5 text-xs font-bold text-primary hover:border-primary"
                  >
                    {item ? "Swap" : "Pick"}
                  </button>
                </li>
              ))}
            </ol>
            <div className="border-t border-border bg-highlight-soft p-4 md:p-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="text-3xl leading-none font-extrabold tabular-nums">
                  {formatINR(boxPrice, 0)}
                  <span className="ml-2 text-xs font-semibold text-muted-foreground">{boxCount} × 30 ml</span>
                </p>
                <p className="text-sm font-extrabold text-success">
                  Save {formatINR(boxCount * CART_OFFER_REGULAR_PRICE - boxPrice, 0)}
                </p>
              </div>
              <p className="mt-2 text-xs text-muted-foreground">Individual 30 ml bottles are {singlePrice} each.</p>
              <p aria-live="polite" className="mt-2 text-xs font-semibold text-foreground">{boxStatus}</p>
              <Button variant="buy" size="lg" className="mt-3 hidden w-full md:inline-flex" disabled={!canAddBox} onClick={addBox}>
                Add gift box to cart
              </Button>
            </div>
          </section>
        </div>

      </div>

      {drag.dragging?.showDock && (
        <div data-gift-box-dock aria-hidden="true" className="fixed inset-x-2 top-24 z-[45] mx-auto w-[min(16rem,85vw)] overflow-hidden rounded-md border border-primary bg-card shadow-xl md:top-28">
          <p className="bg-primary px-3 py-1.5 text-center text-xs font-extrabold text-primary-foreground">Drop into your gift box</p>
          <GiftBoxPreview slots={preview} dragActive dropSlot={drag.dragging.slot} />
        </div>
      )}
      {drag.dragging && draggedBottle && (
        <img
          aria-hidden="true"
          alt=""
          src={draggedBottle}
          style={{ left: drag.dragging.x, top: drag.dragging.y }}
          className="pointer-events-none fixed z-[60] h-24 w-14 -translate-x-1/2 -translate-y-1/2 object-contain drop-shadow-lg"
        />
      )}

      <aside data-product-purchase-bar aria-label="Purchase your gift box" className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-card px-4 pb-[env(safe-area-inset-bottom)] shadow-md md:hidden">
        <div className="flex h-[var(--mobile-nav-height)] items-center justify-between gap-3">
          <div className="shrink-0">
            <p className="text-lg leading-tight font-extrabold">{formatINR(boxPrice, 0)}</p>
            <p className="text-[11px] font-semibold text-muted-foreground">{chosen.length} of {boxCount} picked</p>
          </div>
          <Button variant="buy" size="lg" className="flex-1 font-bold" disabled={!canAddBox} onClick={addBox}>
            Add gift box to cart
          </Button>
        </div>
      </aside>
    </div>
  );
}

function FragranceChoice({ item, position, inStock, canAddSingle, drag, onChoose, onAddSingle }: {
  item: BoxFragrance;
  position: number;
  inStock: boolean;
  canAddSingle: boolean;
  drag: ReturnType<typeof useGiftBoxDrag>;
  onChoose: () => void;
  onAddSingle: () => void;
}) {
  const { p, v } = item;
  const selected = position >= 0;
  const draggable = inStock || selected;
  const notes = [
    { label: "Top", value: p.top_notes },
    { label: "Heart", value: p.heart_notes },
    { label: "Base", value: p.base_notes },
  ].filter(({ value }) => value.trim());

  return (
    <article className="min-w-0 overflow-hidden rounded-md border border-border bg-card">
      <div
        data-gift-box-source={p.slug}
        className={`relative select-none bg-media ${draggable ? "cursor-grab active:cursor-grabbing" : ""}`}
        onPointerDown={(event) => {
          if (draggable && event.pointerType !== "touch") drag.start(event, p.slug);
        }}
        onPointerMove={drag.move}
        onPointerUp={drag.finish}
        onPointerCancel={drag.cancel}
        onLostPointerCapture={drag.cancel}
      >
        <img src={resolveImage(p.image_url)} alt="" width={1122} height={1402} loading="lazy" decoding="async" draggable={false} className="pointer-events-none aspect-square w-full object-cover" />
        {draggable && (
          <span
            data-gift-box-grip
            aria-hidden="true"
            title={`Drag ${p.name} to your gift box`}
            className="absolute top-2 right-2 grid size-11 touch-none place-items-center rounded-sm border border-border bg-card/95 text-primary shadow-sm"
            onPointerDown={(event) => {
              event.stopPropagation();
              drag.start(event, p.slug);
            }}
          >
            <Grip className="size-5" />
          </span>
        )}
      </div>
      <div className="p-2.5 sm:p-3">
        <h3 className="text-xl leading-tight font-bold">
          <Link to="/product/$slug" params={{ slug: p.slug }} className="hover:text-primary">{p.name}</Link>
        </h3>
        <p className="mt-1 text-xs text-muted-foreground">{p.family} · {v.size_label}</p>
        <div className="mt-3 space-y-2">
          {selected ? (
            <p className="flex min-h-9 items-center justify-center gap-1.5 rounded-sm bg-highlight-soft px-1 text-xs font-bold text-primary">
              <Check aria-hidden="true" className="size-3.5" /> In box · Slot {position + 1}
            </p>
          ) : (
            <Button type="button" size="sm" variant="buy" disabled={!inStock} onClick={onChoose}
              aria-label={`Add ${p.name} to your gift box`} className="w-full px-1.5 text-xs sm:px-2">
              <Plus aria-hidden="true" className="size-3.5" /> {inStock ? "Add to box" : "Unavailable"}
            </Button>
          )}
          <Button type="button" size="sm" variant="outline" disabled={!canAddSingle} onClick={onAddSingle}
            aria-label={`Add single ${p.name} for ${singlePrice}`} className="w-full px-1.5 text-xs sm:px-2">
            Add single · {singlePrice}
          </Button>
        </div>
        <details className="group mt-3 border-t border-border pt-2.5">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-1 text-xs font-bold text-foreground [&::-webkit-details-marker]:hidden">
            Fragrance details
            <ChevronDown aria-hidden="true" className="size-4 shrink-0 text-primary transition-transform group-open:rotate-180" />
          </summary>
          <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{p.short_description}</p>
          <dl className="mt-2 space-y-1 text-xs leading-relaxed">
            {notes.map(({ label, value }) => (
              <div key={label}>
                <dt className="inline font-bold">{label} </dt>
                <dd className="inline text-muted-foreground">{value}</dd>
              </div>
            ))}
          </dl>
        </details>
      </div>
    </article>
  );
}
