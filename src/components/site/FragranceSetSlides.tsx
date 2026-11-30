import trialPackArtwork from "@/assets/ittrafa-trial-pack.jpg";
import { Link, useNavigate } from "@tanstack/react-router";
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
    action: "Buy 3-in-1 Pack",
  },
  {
    type: "trial",
    title: "Trial Pack",
    description: "All five Ittrafa fragrances in pencil-shaped spray bottles.",
    size: "5 × 10 ml",
    fragrances: null,
    action: "Buy Trial Pack",
  },
] as const;

export function FragranceSetSlides({ products }: { products: ProductWithVariants[] }) {
  const [api, setApi] = useState<CarouselApi>();
  const [activeSlide, setActiveSlide] = useState(0);
  const cart = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    if (!api) return;
    const select = () => setActiveSlide(api.selectedScrollSnap());
    select();
    api.on("select", select);
    return () => {
      api.off("select", select);
    };
  }, [api]);

  return (
    <section className="border-y border-border bg-card px-4 py-10 sm:px-8 sm:py-14">
      <Carousel setApi={setApi} aria-label="Ittrafa fragrance sets" className="mx-auto max-w-5xl">
        <CarouselContent>
          {slides.map(({ type, title, description, size, fragrances, action }) => {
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
              <CarouselItem key={title} aria-label={title} className="flex flex-col">
                <div className="mx-auto max-w-2xl text-center">
                  <p className="eyebrow">Limited Offer · {size}</p>
                  <h2 className="mt-2 font-display text-4xl sm:text-6xl">{title}</h2>
                  <p className="mt-3 text-sm text-muted-foreground sm:text-base">{description}</p>
                  <p className="mt-3 font-display text-3xl text-highlight">
                    {formatINR(FIXED_COMBO_PRICES[type]!)}
                  </p>
                </div>
                {fragrances ? (
                  <div className="mx-auto my-7 grid max-w-3xl grid-cols-3 gap-2 sm:my-9 sm:gap-5">
                    {fragrances.map(({ slug, name }) => (
                      <figure key={slug} className="border border-highlight/30 bg-media">
                        <img
                          src={resolveImage("asset:" + slug)}
                          alt={`Ittrafa ${name} bottle`}
                          width={1122}
                          height={1402}
                          className="aspect-[4/5] w-full object-cover"
                          loading="lazy"
                          decoding="async"
                        />
                        <figcaption className="px-1 py-2 text-center text-xs font-semibold sm:py-3 sm:text-sm">
                          {name}
                        </figcaption>
                      </figure>
                    ))}
                  </div>
                ) : (
                  <img
                    src={trialPackArtwork}
                    alt="Five pencil-shaped Ittrafa perfume bottles in a burgundy box"
                    width={1536}
                    height={1024}
                    className="mx-auto my-7 max-h-96 w-full max-w-3xl object-contain sm:my-9"
                    loading="lazy"
                    decoding="async"
                  />
                )}
                <div className="mt-auto text-center">
                  <p className="mb-4 text-sm font-semibold">
                    Buy this pack and save ₹300 on your next Full Collection.{" "}
                    <Link to="/support" className="underline underline-offset-4">
                      Claim through support
                    </Link>
                  </p>
                  <Button
                    size="lg"
                    disabled={!line}
                    onClick={() => {
                      if (!line) return;
                      cart.add(line);
                      void navigate({ to: "/cart" });
                    }}
                  >
                    {line ? action : "Out of stock"}
                  </Button>
                </div>
              </CarouselItem>
            );
          })}
        </CarouselContent>
        <div className="mt-4 flex justify-center">
          {slides.map(({ title }, index) => (
            <button
              key={title}
              type="button"
              aria-label={`Show ${title}`}
              aria-current={activeSlide === index ? "true" : undefined}
              onClick={() => api?.scrollTo(index)}
              className="grid size-11 place-items-center"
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
