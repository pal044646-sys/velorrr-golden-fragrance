import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { productsQuery } from "@/lib/queries";
import { PageHeader } from "@/components/site/PageShell";
import { COMBOS, comboPrice, type ComboType } from "@/lib/offers";
import { formatINR } from "@/lib/pricing";
import { resolveImage } from "@/lib/product-images";
import { useCart } from "@/lib/cart";
import { Reviews } from "@/components/site/Reviews";

export const Route = createFileRoute("/offers")({
  head: () => ({
    meta: [
      { title: "Perfume Offers & Winter Gift Sets | Ittrafa" },
      { name: "description", content: "Shop Ittrafa perfume offers for winter gifting, Christmas and New Year. Choose one fragrance for ₹799, any two for ₹1,499, or all five for the price of four." },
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
  // Combos use each fragrance's first (smallest) size.
  const items = products
    .filter((p) => p.product_variants.length > 0)
    .map((p) => ({ p, v: p.product_variants[0] }));

  return (
    <div className="mx-auto max-w-7xl px-5 pb-16 md:px-8">
      <PageHeader eyebrow="Offers" title="Perfume Offers & Gift Sets" intro="Choose an Ittrafa fragrance set for winter gifting, from a Christmas surprise to a New Year treat." />
      <div className="grid gap-8 lg:grid-cols-3">
        {(Object.keys(COMBOS) as ComboType[]).map((t) => (
          <ComboCard key={t} type={t} items={items} />
        ))}
      </div>
      <Reviews />
    </div>
  );
}

type Item = { p: { id: string; name: string; slug: string; image_url: string }; v: { id: string; price_paise: number; size_label: string; stock: number } };

function ComboCard({ type, items }: { type: ComboType; items: Item[] }) {
  const combo = COMBOS[type];
  const isAll = type === "five";
  const [picked, setPicked] = useState<string[]>([]);
  const chosen = isAll ? items.slice(0, 5) : items.filter((i) => picked.includes(i.v.id));
  const regular = chosen.reduce((s, i) => s + i.v.price_paise, 0);
  const price = comboPrice(type, chosen.map((i) => i.v.price_paise));
  const cart = useCart();

  const toggle = (id: string) =>
    setPicked((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : cur.length < combo.count ? [...cur, id] : cur));

  const add = () => {
    if (price === null) return;
    const ids = chosen.map((i) => i.v.id).sort();
    cart.add({
      variantId: `combo-${type}-${ids.join("-")}`,
      slug: chosen[0].p.slug,
      name: `${combo.title}: ${chosen.map((i) => i.p.name).join(", ")}`,
      sizeLabel: chosen[0].v.size_label,
      unitPrice: price,
      image: resolveImage(chosen[0].p.image_url),
      quantity: 1,
      stock: Math.min(10, ...chosen.map((i) => i.v.stock)),
      combo: { type, variantIds: ids },
    });
    toast.success("Combo added to your bag");
    cart.setOpen(true);
    if (!isAll) setPicked([]);
  };

  return (
    <section className="flex flex-col border border-gold/40 bg-card p-6">
      <p className="eyebrow mb-2">{isAll ? "Buy 4, get 1 free" : `Pick ${combo.count}`}</p>
      <h2 className="font-display text-3xl">{combo.title}</h2>
      <p className="mt-1 text-sm text-muted-foreground">{combo.blurb}</p>
      <ul className="mt-5 flex-1 space-y-2">
        {items.map((i) => {
          const on = isAll ? chosen.includes(i) : picked.includes(i.v.id);
          return (
            <li key={i.v.id}>
              <button
                type="button"
                disabled={isAll || i.v.stock === 0}
                onClick={() => toggle(i.v.id)}
                className={`flex w-full items-center gap-3 border px-3 py-2 text-left text-sm transition-colors ${on ? "border-gold bg-gold/10" : "border-border hover:border-gold/60"} disabled:cursor-default`}
              >
                <img src={resolveImage(i.p.image_url)} alt="" className="h-10 w-10 object-cover" />
                <span className="flex-1">{i.p.name} <span className="text-muted-foreground">· {i.v.size_label}</span></span>
                {on && <span className="text-gold">✓</span>}
              </button>
            </li>
          );
        })}
      </ul>
      <div className="mt-6 flex items-end justify-between">
        <div>
          {price !== null ? (
            <>
              <p className="font-display text-3xl text-gold">{formatINR(price)}</p>
              {regular > price && <p className="text-xs text-muted-foreground line-through">{formatINR(regular)}</p>}
            </>
          ) : (
            <p className="text-sm text-muted-foreground">Select {combo.count - picked.length} more</p>
          )}
        </div>
        <button
          onClick={add}
          disabled={price === null}
          className="bg-gold-gradient px-5 py-3 text-[11px] uppercase tracking-[0.25em] text-primary-foreground disabled:opacity-40"
        >
          Add combo
        </button>
      </div>
    </section>
  );
}
