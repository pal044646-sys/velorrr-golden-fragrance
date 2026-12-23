import { useState } from "react";
import { DuoCatalog } from "./DuoCatalog";
import { toast } from "sonner";
import { COMBOS, FIXED_COMBO_PRICES, acceptsComboVariant, comboPrice, type ComboType } from "@/lib/offers";
import { formatINR } from "@/lib/pricing";
import { resolveImage } from "@/lib/product-images";
import { makeComboCartLine, useCart } from "@/lib/cart";
import type { ProductWithVariants } from "@/lib/store.functions";

export function ComboCard({ type, products }: {
  type: Exclude<ComboType, "box">;
  products: ProductWithVariants[];
}) {
  const items = products.flatMap((p) => {
    const v = p.product_variants.find((variant) => acceptsComboVariant(type, variant.size_label, p.slug));
    return v ? [{ p, v }] : [];
  });
  const combo = COMBOS[type];
  const isAll = type === "five";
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

  const add = (selection: typeof items) => {
    const line = makeComboCartLine(type, selection);
    if (soldOut || !line) return;
    cart.add(line);
    toast.success("Combo added to your bag");
    cart.setOpen(true);
    if (!isAll) setPicked([]);
  };

  if (type === "two") return <DuoCatalog items={items} onAdd={add} />;

  return (
    <section id={type} className="scroll-mt-32 flex flex-col border border-highlight/40 bg-card p-5 text-card-foreground sm:p-6">
      <p className="eyebrow mb-2">{type === "five" ? "Buy 4, get 1 free" : `Pick ${combo.count}`}</p>
      <h2 className="font-display text-3xl">{combo.title}</h2>
      <p className="mt-1 text-sm text-muted-foreground">{combo.blurb}</p>
      <ul className="mt-5 flex-1 space-y-2">
        {items.map((i) => {
          const on = isAll ? chosen.includes(i) : picked.includes(i.v.id);
          return (
            <li key={i.v.id}>
              <button
                type="button"
                aria-pressed={on}
                disabled={isAll || i.v.stock <= 0 || (!on && picked.length >= combo.count)}
                onClick={() => toggle(i.v.id)}
                className={`flex w-full items-center gap-3 border px-3 py-2 text-left text-sm transition-colors ${on ? "border-highlight bg-highlight/10" : "border-border hover:border-highlight/60"} disabled:cursor-default disabled:aria-[pressed=false]:opacity-50`}
              >
                <img src={resolveImage(i.p.image_url)} alt="" className="h-10 w-10 object-cover" />
                <span className="flex-1">{i.p.name} <span className="text-muted-foreground">· {i.v.size_label}</span></span>
                {on && <span className="text-highlight">✓</span>}
              </button>
            </li>
          );
        })}
      </ul>
      <div className="mt-6 flex flex-wrap gap-2 items-end justify-between">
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
          onClick={() => add(chosen)}
          disabled={price === null || soldOut || chosen.some((item) => item.v.stock <= 0)}
          className="bg-primary px-5 py-3 text-[11px] uppercase tracking-[0.25em] text-primary-foreground disabled:opacity-40"
        >
          Add combo
        </button>
      </div>
    </section>
  );
}
