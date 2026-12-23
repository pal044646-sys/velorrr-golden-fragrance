import { useState } from "react";
import { ChevronLeft, ChevronRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FIXED_COMBO_PRICES } from "@/lib/offers";
import { formatINR } from "@/lib/pricing";
import { productEditorial } from "@/lib/product-editorial";
import { resolveImage } from "@/lib/product-images";
import type { ProductWithVariants, Variant } from "@/lib/store.functions";

const pairings = [
  {
    scents: ["golden-aura", "midnight-noir"],
    title: "From first light to last call.",
    copy: "Wake up to bergamot and orange blossom. Switch to black pepper and vanilla after dark.",
  },
  {
    scents: ["velvet-rose", "royal-oud"],
    title: "Petals by day. Oud by night.",
    copy: "Wear rose and peony to a long lunch. Save saffron and warm sandalwood for dinner.",
  },
  {
    scents: ["ocean-veil", "golden-aura"],
    title: "Sea breeze to golden hour.",
    copy: "Start with cool marine notes and clean musk. Reach for citrus and amber as the sun dips.",
  },
];

type Item = { p: ProductWithVariants; v: Variant };

export function DuoCatalog({ items, onAdd }: { items: Item[]; onAdd: (pair: Item[]) => void }) {
  const [page, setPage] = useState(0);
  const [picked, setPicked] = useState<string[]>([]);
  const [custom, setCustom] = useState(false);
  const available = items.filter(({ v }) => v.stock > 0);
  const looks = pairings.flatMap((look) => {
    const pair = look.scents.flatMap((slug) => available.filter(({ p }) => p.slug === slug));
    return pair.length === 2 ? [{ ...look, pair }] : [];
  });
  const current = page % (looks.length || 1);
  const look = looks[current];
  const choosing = custom || !look;
  const pair = choosing
    ? picked.flatMap((id) => available.filter(({ v }) => v.id === id))
    : look.pair;
  const soldOut = available.length < 2;
  const sizes = [...new Set(items.map(({ v }) => v.size_label))];

  return (
    <section
      id="two"
      aria-label="Duo Pack"
      className="flex min-w-0 scroll-mt-32 flex-col border border-highlight/40 bg-card text-card-foreground"
    >
      <div className="grid aspect-[4/3] grid-cols-2 gap-px bg-media">
        {[0, 1].map((slot) => {
          const product = pair[slot]?.p;
          const photo = product && productEditorial[product.slug];
          return product ? (
            <img
              key={slot}
              src={photo?.image ?? resolveImage(product.image_url)}
              alt={photo?.imageAlt ?? product.name}
              loading="lazy"
              decoding="async"
              className="h-full min-h-0 w-full object-cover"
            />
          ) : (
            <div
              key={slot}
              className="grid place-items-center bg-campaign font-display text-6xl italic text-highlight"
            >
              0{slot + 1}
            </div>
          );
        })}
      </div>
      <div className="flex items-center justify-between gap-1 bg-offer-band px-2 text-offer-foreground">
        {!choosing && looks.length > 1 && (
          <button
            aria-label="Previous pairing"
            className="grid size-11 shrink-0 place-items-center"
            onClick={() => setPage((current + looks.length - 1) % looks.length)}
          >
            <ChevronLeft size={18} />
          </button>
        )}
        <p
          aria-live="polite"
          className="flex-1 py-3 text-center text-xs font-semibold tracking-wide sm:text-sm"
        >
          {pair.length ? pair.map(({ p }) => p.name).join("  +  ") : "Choose your two fragrances"}
        </p>
        {!choosing && looks.length > 1 && (
          <button
            aria-label="Next pairing"
            className="grid size-11 shrink-0 place-items-center"
            onClick={() => setPage((current + 1) % looks.length)}
          >
            <ChevronRight size={18} />
          </button>
        )}
      </div>
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="eyebrow font-bold">
            Duo Pack{sizes.length === 1 && ` · 2 × ${sizes[0]}`}
          </h2>
          <p className="text-xl font-bold">{formatINR(FIXED_COMBO_PRICES.two!)}</p>
        </div>
        <h3 className="mt-2 font-display text-3xl font-semibold leading-none text-balance lg:text-4xl">
          {choosing ? "Two scents, your way." : look.title}
        </h3>
        {choosing ? (
          <div className="mt-4 flex flex-wrap gap-2">
            {items.map(({ p, v }) => {
              const selected = picked.includes(v.id);
              return (
                <button
                  key={v.id}
                  aria-pressed={selected}
                  disabled={v.stock <= 0 || (!selected && pair.length >= 2)}
                  onClick={() =>
                    setPicked(
                      selected
                        ? picked.filter((id) => id !== v.id)
                        : [...pair.map(({ v }) => v.id), v.id],
                    )
                  }
                  className="inline-flex min-h-11 items-center gap-1 rounded-sm border border-border px-3 text-sm aria-pressed:border-highlight aria-pressed:bg-highlight-soft aria-pressed:text-highlight disabled:opacity-50"
                >
                  {selected && <Check size={14} />}
                  {p.name}
                  {sizes.length > 1 && ` · ${v.size_label}`}
                  {v.stock <= 0 && " (sold out)"}
                </button>
              );
            })}
          </div>
        ) : (
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{look.copy}</p>
        )}
        <div className="mt-auto flex flex-wrap gap-2 pt-5">
          {look && (
            <Button
              size="lg"
              variant="outline"
              className="flex-1 px-3"
              onClick={() => setCustom(!custom)}
            >
              {choosing ? "See pairings" : "Choose my own"}
            </Button>
          )}
          <Button
            size="lg"
            className="flex-1 px-3 font-bold"
            disabled={pair.length !== 2}
            onClick={() => {
              onAdd(pair);
              setPicked([]);
            }}
          >
            {soldOut ? "Out of stock" : "Add Duo Pack"}
          </Button>
        </div>
      </div>
    </section>
  );
}
