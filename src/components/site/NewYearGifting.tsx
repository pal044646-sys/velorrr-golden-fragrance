import { useState } from "react";
import { ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cartQuantityForVariant, makeComboCartLine, useCart } from "@/lib/cart";
import { acceptsComboVariant, comboPrice } from "@/lib/offers";
import { formatINR } from "@/lib/pricing";
import type { ProductWithVariants } from "@/lib/store.functions";
import midnight from "@/assets/new-year/midnight.jpg";
import coast from "@/assets/new-year/coast.jpg";
import blush from "@/assets/new-year/blush.jpg";
import mist from "@/assets/new-year/mist.jpg";
import dusk from "@/assets/new-year/dusk.jpg";
import sunrise from "@/assets/new-year/sunrise.jpg";

const gifts = {
  Men: [
    { name: "Midnight Reserve", scents: ["royal-oud", "midnight-noir"], image: midnight },
    { name: "Oud on the Coast", scents: ["ocean-veil", "royal-oud"], image: coast },
  ],
  Women: [
    { name: "Golden Blush", scents: ["velvet-rose", "golden-aura"], image: blush },
    { name: "Rose Mist", scents: ["velvet-rose", "ocean-veil"], image: mist },
  ],
  Unisex: [
    { name: "Dawn to Dusk", scents: ["golden-aura", "midnight-noir"], image: dusk },
    { name: "Coastal Sunrise", scents: ["ocean-veil", "golden-aura"], image: sunrise },
  ],
} as const;

type Audience = keyof typeof gifts;
type Gift = (typeof gifts)[Audience][number];
type Catalog = { products: ProductWithVariants[] };
const audiences = Object.keys(gifts) as Audience[];

export function NewYearGifting({ products }: Catalog) {
  return (
    <section
      id="new-year-gifting"
      className="gifting scroll-mt-32 px-3 py-8 sm:px-6 md:py-12"
      aria-labelledby="gifting-title"
    >
      <div className="mx-auto max-w-3xl">
        <h2
          id="gifting-title"
          className="gift-type mb-5 text-[clamp(2rem,6vw,3.25rem)] text-gift-ink"
        >
          New Year Gifting
        </h2>
        <Tabs defaultValue="Men">
          <TabsList
            aria-label="Gift recipient"
            className="grid h-auto grid-cols-3 rounded-2xl border border-gift-gold/45 bg-card p-1 shadow-sm"
          >
            {audiences.map((audience) => (
              <TabsTrigger
                key={audience}
                value={audience}
                className="gift-type gift-tab min-h-11 rounded-xl text-xl text-gift-ink data-[state=active]:bg-gift-sale data-[state=active]:text-primary-foreground sm:text-2xl"
              >
                {audience}
              </TabsTrigger>
            ))}
          </TabsList>
          {audiences.map((audience) => (
            <TabsContent
              key={audience}
              value={audience}
              className="mt-7 grid grid-cols-2 gap-3 sm:gap-6"
            >
              {gifts[audience].map((gift) => (
                <GiftCard key={gift.name} gift={gift} audience={audience} products={products} />
              ))}
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </section>
  );
}

function GiftCard({ gift, audience, products }: Catalog & { gift: Gift; audience: Audience }) {
  const cart = useCart();
  const [open, setOpen] = useState(false);
  const items = gift.scents.flatMap((slug) => {
    const p = products.find((product) => product.slug === slug);
    const v = p?.product_variants.find(
      (variant) =>
        variant.size_label === "50 ml" && acceptsComboVariant("two", variant.size_label, slug),
    );
    return p && v ? [{ p, v }] : [];
  });
  const prices = items.map(({ v }) => v.price_paise);
  const price = comboPrice("two", prices);
  if (price === null) return null;
  const regular = prices.reduce((sum, amount) => sum + amount, 0);
  const discount = regular > price ? Math.floor((100 * (regular - price)) / regular) : 0;
  const line = makeComboCartLine("two", items, gift.image);
  const atLimit = items.some(({ v }) => cartQuantityForVariant(cart.lines, v.id) >= v.stock);
  const names = items.map(({ p }) => p.name).join(" + ");
  const pricing = (
    <span className="gift-type flex flex-wrap items-baseline justify-center gap-x-2 text-[clamp(1.6rem,5vw,2.35rem)] text-gift-sale">
      {formatINR(price, 0)}
      {discount > 0 && (
        <del className="text-[0.65em] text-muted-foreground decoration-2">
          {formatINR(regular, 0)}
        </del>
      )}
    </span>
  );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button
          type="button"
          className="gift-card group relative flex min-w-0 flex-col items-center border border-gift-gold bg-gift-paper text-center text-foreground shadow-sm"
        >
          <span className="gift-photo block w-full overflow-hidden border-b-4 border-offer-band">
            <img
              src={gift.image}
              alt={names}
              loading="lazy"
              width="768"
              height="768"
              className="aspect-square w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          </span>
          {discount > 0 && (
            <span className="gift-type absolute -top-3 right-[4%] grid aspect-square w-[30%] max-w-20 place-content-center rounded-full border-2 border-gift-paper bg-gift-sale text-[clamp(1.2rem,4vw,2rem)] text-primary-foreground shadow-md ring-2 ring-gift-gold">
              {discount}% <span className="text-[0.62em]">off</span>
            </span>
          )}
          <span className="mt-3 rounded-full bg-gift-pill px-3 py-1 text-xs font-extrabold uppercase text-primary-foreground sm:text-base">
            2 × 50 ml
          </span>
          <span className="gift-type mt-2 px-1 text-[clamp(1.25rem,4vw,2rem)]">{gift.name}</span>
          <span className="mb-2 mt-1 rounded-md bg-muted px-2 py-0.5 text-xs">
            {audience === "Unisex" ? audience : `For ${audience}`}
          </span>
          <span className="mt-auto">{pricing}</span>
          <span className="my-3 inline-flex items-center gap-1 text-xs font-bold text-gift-ink sm:text-sm">
            {line ? "View details" : "Out of stock"} <ChevronRight size={15} />
          </span>
        </button>
      </DialogTrigger>
      <DialogContent className="max-h-[90dvh] w-[94vw] overflow-y-auto rounded-xl bg-gift-paper p-5">
        <DialogTitle className="gift-type pr-6 text-3xl text-gift-ink">{gift.name}</DialogTitle>
        <DialogDescription>{names} · 2 × 50 ml</DialogDescription>
        <img
          src={gift.image}
          alt={names}
          className="mx-auto aspect-square w-full max-w-[min(30dvh,17rem)] rounded-lg object-cover"
        />
        {items.map(({ p, v }) => (
          <div key={p.slug} className="border-t border-gift-gold/50 pt-3">
            <h4 className="font-sans text-sm font-bold">
              {p.name} · {v.size_label}
            </h4>
            <p className="mt-1 text-sm text-muted-foreground">{p.short_description}</p>
          </div>
        ))}
        {pricing}
        <Button
          size="lg"
          disabled={!line || atLimit}
          onClick={() => {
            if (!line || atLimit) return;
            cart.add(line);
            setOpen(false);
            cart.setOpen(true);
          }}
        >
          {!line ? "Out of stock" : atLimit ? "Stock limit reached" : "Add duo to bag"}
        </Button>
      </DialogContent>
    </Dialog>
  );
}
