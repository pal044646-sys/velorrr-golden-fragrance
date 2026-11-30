import trialPackArtwork from "@/assets/ittrafa-trial-pack.jpg";
import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from "@/components/ui/carousel";
import { makeComboCartLine, useCart } from "@/lib/cart";
import { COLLECTION_SLUGS, FIXED_COMBO_PRICES, acceptsComboVariant } from "@/lib/offers";
import { formatINR } from "@/lib/pricing";
import { resolveImage } from "@/lib/product-images";
import type { ProductWithVariants } from "@/lib/store.functions";

const slides = [
  {
    type: "box",
    title: "Buy all 3 in one pack",
    description: "Velvet Rose, Royal Oud and Midnight Noir together in one box.",
    size: "3 × 30 ml",
    fragrances: [
      { slug: "velvet-rose", name: "Velvet Rose" },
      { slug: "royal-oud", name: "Royal Oud" },
      { slug: "midnight-noir", name: "Midnight Noir" },
    ],
  },
  {
    type: "trial",
    title: "Trial Pack",
    description: "All five Ittrafa fragrances in pencil-shaped spray bottles.",
    size: "5 × 10 ml",
    fragrances: null,
  },
] as const;

export function FragranceSetSlides({ products }: { products: ProductWithVariants[] }) {
  const [api, setApi] = useState<CarouselApi>();
  const [activeSlide, setActiveSlide] = useState(0);
  const cart = useCart();

  useEffect(() => {
    if (!api) return;
    const select = () => setActiveSlide(api.selectedScrollSnap());
    select();
    api.on("select", select);
    api.on("reInit", select);
    return () => {
      api.off("select", select);
      api.off("reInit", select);
    };
  }, [api]);

  return (
    <section
      aria-labelledby="fragrance-set-heading"
      className="bg-offer-band px-3 py-8 text-offer-foreground sm:px-8 md:py-12"
    >
      <div className="mx-auto mb-5 max-w-5xl">
        <h2 id="fragrance-set-heading" className="font-display text-3xl sm:text-5xl">
          Fragrance set offers
        </h2>
      </div>
      <Carousel
        setApi={setApi}
        opts={{ align: "start" }}
        aria-label="Ittrafa fragrance sets"
        className="mx-auto max-w-5xl"
      >
        <CarouselContent>
          {slides.map(({ type, title, description, size, fragrances }) => {
            const slugs = fragrances?.map(({ slug }) => slug) ?? COLLECTION_SLUGS;
            const items = slugs.flatMap((slug) => {
              const p = products.find((product) => product.slug === slug);
              const v = p?.product_variants.find((variant) =>
                acceptsComboVariant(type, variant.size_label, slug),
              );
              return p && v ? [{ p, v }] : [];
            });
            const line = makeComboCartLine(
              type,
              items,
              type === "trial" ? trialPackArtwork : undefined,
            );
            return (
              <CarouselItem
                key={title}
                aria-label={title}
                className="flex basis-[88%] md:basis-1/2"
              >
                <article className="flex w-full min-w-0 flex-col overflow-hidden rounded-sm bg-card text-card-foreground">
                  {fragrances ? (
                    <div className="grid aspect-[3/2] grid-cols-3 grid-rows-1 gap-px overflow-hidden bg-media">
                      {fragrances.map(({ slug, name }) => (
                        <img
                          key={slug}
                          src={resolveImage("asset:" + slug)}
                          alt={`Ittrafa ${name} bottle`}
                          width={1122}
                          height={1402}
                          className="h-full min-h-0 w-full object-cover"
                          loading="lazy"
                          decoding="async"
                        />
                      ))}
                    </div>
                  ) : (
                    <img
                      src={trialPackArtwork}
                      alt="Five pencil-shaped Ittrafa perfume bottles in a burgundy box"
                      width={1536}
                      height={1024}
                      className="aspect-[3/2] w-full bg-media object-contain"
                      loading="lazy"
                      decoding="async"
                    />
                  )}
                  <div className="flex flex-1 flex-col p-4 sm:p-5">
                    <p className="text-[11px] font-bold uppercase tracking-widest text-highlight">
                      Limited Offer · {size}
                    </p>
                    <h3 className="mt-1 font-display text-3xl">{title}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">{description}</p>
                    <p className="mt-3 text-xl font-bold">{formatINR(FIXED_COMBO_PRICES[type]!)}</p>
                    <div className="mt-auto pt-3">
                      <p className="mb-3 border-t border-border pt-3 text-xs leading-relaxed text-muted-foreground">
                        Buy this pack and save ₹300 on your next Full Collection.{" "}
                        <Link
                          to="/support"
                          className="font-semibold text-highlight underline underline-offset-2"
                        >
                          Claim through support
                        </Link>
                      </p>
                      <Button
                        size="lg"
                        className="w-full font-bold"
                        disabled={!line}
                        onClick={() => {
                          if (!line) return;
                          cart.add(line);
                          cart.setOpen(true);
                        }}
                      >
                        {line ? "Add to cart" : "Out of stock"}
                      </Button>
                    </div>
                  </div>
                </article>
              </CarouselItem>
            );
          })}
        </CarouselContent>
        <div className="mt-2 flex justify-center md:hidden">
          {slides.map(({ title }, index) => (
            <button
              key={title}
              type="button"
              aria-label={`Show ${title}`}
              aria-current={activeSlide === index ? "true" : undefined}
              onClick={() => api?.scrollTo(index)}
              className="grid size-11 place-items-center focus-visible:outline-offer-foreground"
            >
              <span
                className={`h-1.5 rounded-full bg-current transition-[width,opacity] ${activeSlide === index ? "w-6" : "w-1.5 opacity-50"}`}
              />
            </button>
          ))}
        </div>
      </Carousel>
    </section>
  );
}
