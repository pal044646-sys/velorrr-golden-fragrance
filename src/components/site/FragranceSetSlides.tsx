import trialPackArtwork from "@/assets/ittrafa-trial-pack.jpg";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { FIXED_COMBO_PRICES } from "@/lib/offers";
import { formatINR } from "@/lib/pricing";
import { resolveImage } from "@/lib/product-images";

const slides = [
  {
    type: "box",
    title: "Build your 30 ml combo",
    description: "Choose three Ittrafa fragrances for your box.",
    size: "3 × 30 ml",
    fragrances: [
      { slug: "velvet-rose", name: "Velvet Rose" },
      { slug: "royal-oud", name: "Royal Oud" },
      { slug: "midnight-noir", name: "Midnight Noir" },
    ],
    action: "View combo box",
  },
  {
    type: "trial",
    title: "Trial Pack",
    description: "All five Ittrafa fragrances in pencil-shaped spray bottles.",
    size: "5 × 10 ml",
    fragrances: null,
    action: "View trial pack",
  },
] as const;

export function FragranceSetSlides() {
  return (
    <section className="border-y border-border bg-card px-4 py-10 sm:px-8 sm:py-14">
      <Carousel aria-label="Ittrafa fragrance sets" className="mx-auto max-w-5xl">
        <CarouselContent>
          {slides.map(({ type, title, description, size, fragrances, action }) => (
            <CarouselItem key={title} aria-label={title}>
              <div className="mx-auto max-w-2xl text-center">
                <p className="eyebrow">{size}</p>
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
              <div className="text-center">
                <Button asChild size="lg">
                  <Link to="/offers" hash={type}>
                    {action}
                    <ArrowUpRight aria-hidden="true" />
                  </Link>
                </Button>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
        <div className="mt-5 flex justify-center gap-3">
          <CarouselPrevious className="static size-11 translate-y-0" />
          <CarouselNext className="static size-11 translate-y-0" />
        </div>
      </Carousel>
    </section>
  );
}
