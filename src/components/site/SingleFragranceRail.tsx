import { useId } from "react";
import { Button } from "@/components/ui/button";
import { Carousel, CarouselContent, CarouselItem } from "@/components/ui/carousel";
import { giftBoxBottles } from "@/lib/gift-box-images";
import { CART_OFFER_REGULAR_PRICE, COMBOS, FIXED_COMBO_PRICES } from "@/lib/offers";
import { formatINR } from "@/lib/pricing";
import { resolveImage } from "@/lib/product-images";
import type { ProductWithVariants } from "@/lib/store.functions";

export type SingleFragrance = Pick<ProductWithVariants, "slug" | "name" | "image_url"> & { canAdd: boolean };

const singlePrice = formatINR(CART_OFFER_REGULAR_PRICE, 0);
const boxBottlePrice = Math.ceil(FIXED_COMBO_PRICES.box! / COMBOS.box.count);
const boxSaving = CART_OFFER_REGULAR_PRICE - boxBottlePrice;
const boxDiscount = Math.floor(boxSaving * 100 / CART_OFFER_REGULAR_PRICE);

export function SingleFragranceRail({ bottles, onAdd }: {
  bottles: SingleFragrance[];
  onAdd: (slug: string) => void;
}) {
  const titleId = useId();
  if (!bottles.length) return null;

  return (
    <section aria-labelledby={titleId} className="border-t border-border bg-highlight-soft px-3 py-4 sm:px-5">
      <h3 id={titleId} className="text-2xl font-bold">Single 30 ml bottles</h3>
      <p className="mt-0.5 text-xs font-semibold text-muted-foreground">{singlePrice} each</p>
      <Carousel
        aria-label="Browse single 30 ml bottles"
        opts={{ align: "start" }}
        tabIndex={0}
        className="mt-3 min-w-0"
      >
        <CarouselContent className="-ml-2 touch-pan-y">
          {bottles.map(({ slug, name, image_url, canAdd }) => (
            <CarouselItem key={slug} className="basis-[42%] pl-2 sm:basis-36">
              <article className="flex h-full min-w-0 flex-col overflow-hidden rounded-sm border border-border bg-card">
                <div className="grid aspect-square max-h-28 place-items-center overflow-hidden bg-media p-2">
                  <img
                    src={giftBoxBottles[slug] ?? resolveImage(image_url)}
                    alt=""
                    draggable={false}
                    loading="lazy"
                    decoding="async"
                    className="pointer-events-none h-full w-full min-h-0 object-contain"
                  />
                </div>
                <div className="flex flex-1 flex-col gap-1.5 p-2">
                  <h4 className="font-sans text-xs leading-tight font-extrabold text-foreground">{name}</h4>
                  <p className="text-sm leading-tight font-extrabold text-primary">{singlePrice}</p>
                  {boxSaving > 0 && (
                    <p className="text-[10px] leading-snug font-semibold text-success">
                      Gift box · {boxDiscount}% off
                      <span className="block">{formatINR(boxSaving, 0)} off per bottle</span>
                    </p>
                  )}
                  <Button
                    type="button"
                    size="sm"
                    disabled={!canAdd}
                    aria-label={`Add single ${name} for ${singlePrice}`}
                    onClick={() => onAdd(slug)}
                    className="mt-auto w-full bg-price-strip px-1.5 text-[11px] font-bold text-price-foreground hover:bg-price-strip/90"
                  >
                    Add to cart
                  </Button>
                </div>
              </article>
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>
    </section>
  );
}
