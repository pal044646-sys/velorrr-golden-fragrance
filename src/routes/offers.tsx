import trialPackArtwork from "@/assets/ittrafa-trial-pack.jpg";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { productsQuery } from "@/lib/queries";
import { PageHeader } from "@/components/site/PageShell";
import { BOX_DEFAULT_FRAGRANCES, COMBOS, COMBO_TYPES, FIXED_COMBO_PRICES, acceptsComboVariant, comboPrice, type ComboType } from "@/lib/offers";
import { formatINR } from "@/lib/pricing";
import { resolveImage } from "@/lib/product-images";
import { makeComboCartLine, useCart } from "@/lib/cart";
import { Reviews } from "@/components/site/Reviews";
import { GiftBoxPreview } from "@/components/site/GiftBoxPreview";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/offers")({
  head: () => ({
    meta: [
      { title: "Perfume Offers & Winter Gift Sets | Ittrafa" },
      { name: "description", content: "Shop the Ittrafa December sale. Explore the ₹599 Trial Pack, the ₹900 30 ml Combo Box, and fragrance sets." },
      { property: "og:title", content: "Combo Offers — Ittrafa" },
      { property: "og:description", content: "Any one ₹799 · Any two ₹1,499 · All five, one free." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(productsQuery()),
  component: Offers,
});

function Offers() {
  const { data: products } = useSuspenseQuery(productsQuery());

  return (
    <div className="mx-auto max-w-7xl px-5 pb-16 md:px-8">
      <PageHeader eyebrow="December Sale" title="Perfume Offers & Gift Sets" intro="Discover your next signature scent with the Trial Pack, 30 ml Combo Box, or Full Collection." />
      <div className="grid gap-8 lg:grid-cols-3">
        {COMBO_TYPES.map((type) => {
          if (type === "box") return <GiftBoxOffer key={type} />;
          const items = products.flatMap((p) => {
            const v = p.product_variants.find((variant) => acceptsComboVariant(type, variant.size_label, p.slug));
            return v ? [{ p, v }] : [];
          });
          return <ComboCard key={type} type={type} items={items} />;
        })}
      </div>
      <div className="mt-16">
        <Reviews />
      </div>
    </div>
  );
}

function GiftBoxOffer() {
  return (
    <section id="box" className="scroll-mt-32 flex flex-col border border-highlight/40 bg-card">
      <Link to="/gift-box" aria-label="See the 3-in-1 Gift Box">
        <GiftBoxPreview slots={BOX_DEFAULT_FRAGRANCES} />
      </Link>
      <div className="flex flex-1 flex-col p-6">
        <h2 className="font-display text-3xl">{COMBOS.box.title}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{COMBOS.box.blurb}</p>
        <p className="mt-3 font-display text-3xl text-highlight">{formatINR(FIXED_COMBO_PRICES.box!)}</p>
        <div className="mt-auto pt-4">
          <Button asChild size="lg" className="w-full font-bold">
            <Link to="/gift-box">Build your gift box</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}

type Item = { p: { id: string; name: string; slug: string; image_url: string }; v: { id: string; price_paise: number; size_label: string; stock: number } };

function ComboCard({ type, items }: { type: ComboType; items: Item[] }) {
  const combo = COMBOS[type];
  const isAll = type === "five" || type === "trial";
  const [picked, setPicked] = useState<string[]>([]);
  const chosen = isAll ? items.slice(0, 5) : items.filter((i) => picked.includes(i.v.id));
  const regular = chosen.reduce((s, i) => s + i.v.price_paise, 0);
  const price = comboPrice(type, chosen.map((i) => i.v.price_paise));
  const cart = useCart();
  const displayPrice = price ?? FIXED_COMBO_PRICES[type];
  const soldOut = items.filter((item) => item.v.stock > 0).length < combo.count ||
    (isAll && chosen.some((item) => item.v.stock <= 0));

  const toggle = (id: string) =>
    setPicked((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : cur.length < combo.count ? [...cur, id] : cur));

  const add = () => {
    const line = makeComboCartLine(type, chosen, type === "trial" ? trialPackArtwork : undefined);
    if (soldOut || !line) return;
    cart.add(line);
    toast.success("Combo added to your bag");
    cart.setOpen(true);
    if (!isAll) setPicked([]);
  };

  return (
    <section id={type} className="scroll-mt-32 flex flex-col border border-highlight/40 bg-card p-6">
      <p className="eyebrow mb-2">{type === "five" ? "Buy 4, get 1 free" : type === "trial" ? "5 × 10 ml" : `Pick ${combo.count}`}</p>
      <h2 className="font-display text-3xl">{combo.title}</h2>
      <p className="mt-1 text-sm text-muted-foreground">{combo.blurb}</p>
      {type === "trial" && (
        <img src={trialPackArtwork} alt="Five pencil-shaped Ittrafa trial bottles" width={1536} height={1024} className="mt-4 w-full border border-border" loading="lazy" />
      )}
      <ul className="mt-5 flex-1 space-y-2">
        {items.map((i) => {
          const on = isAll ? chosen.includes(i) : picked.includes(i.v.id);
          return (
            <li key={i.v.id}>
              <button
                type="button"
                disabled={isAll || i.v.stock === 0}
                onClick={() => toggle(i.v.id)}
                className={`flex w-full items-center gap-3 border px-3 py-2 text-left text-sm transition-colors ${on ? "border-highlight bg-highlight/10" : "border-border hover:border-highlight/60"} disabled:cursor-default`}
              >
                {type !== "trial" && <img src={resolveImage(i.p.image_url)} alt="" className="h-10 w-10 object-cover" />}
                <span className="flex-1">{i.p.name} <span className="text-muted-foreground">· {i.v.size_label}</span></span>
                {on && <span className="text-highlight">✓</span>}
              </button>
            </li>
          );
        })}
      </ul>
      <div className="mt-6 flex items-end justify-between">
        <div>
          {displayPrice !== undefined && <p className="font-display text-3xl text-highlight">{formatINR(displayPrice)}</p>}
          {soldOut ? (
            <p className="text-sm text-muted-foreground">Out of stock</p>
          ) : price === null ? (
            <p className="text-sm text-muted-foreground">Select {combo.count - picked.length} more</p>
          ) : regular > price && (
            <p className="text-xs text-muted-foreground line-through">{formatINR(regular)}</p>
          )}
        </div>
        <button
          onClick={add}
          disabled={price === null || soldOut || chosen.some((item) => item.v.stock <= 0)}
          className="bg-primary px-5 py-3 text-[11px] uppercase tracking-[0.25em] text-primary-foreground disabled:opacity-40"
        >
          Add combo
        </button>
      </div>
    </section>
  );
}
