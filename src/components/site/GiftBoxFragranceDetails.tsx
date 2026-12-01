import { ChevronRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { ProductDescription } from "@/components/site/ProductInformation";
import { SingleFragranceRail, type SingleFragrance } from "@/components/site/SingleFragranceRail";
import { Carousel, CarouselContent, CarouselItem, type CarouselApi } from "@/components/ui/carousel";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { giftBoxBottles } from "@/lib/gift-box-images";
import { CART_OFFER_REGULAR_PRICE } from "@/lib/offers";
import { formatINR } from "@/lib/pricing";
import { fragranceLayers, productEditorial } from "@/lib/product-editorial";
import { productGallery } from "@/lib/product-images";
import type { ProductWithVariants } from "@/lib/store.functions";

export function GiftBoxFragranceDetails({ product, bottles, onAddSingle }: {
  product: ProductWithVariants;
  bottles: SingleFragrance[];
  onAddSingle: (slug: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const pendingSingle = useRef<string | null>(null);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <button
          type="button"
          aria-label={`View ${product.name} details`}
          className="flex min-h-11 w-full cursor-pointer items-center justify-between gap-3 rounded-sm py-3 text-left hover:text-primary"
        >
          <span className="min-w-0">
            <span className="block text-sm font-extrabold">{product.name}</span>
            <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">{product.short_description}</span>
          </span>
          <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-primary" />
        </button>
      </SheetTrigger>
      <SheetContent
        side="bottom"
        onCloseAutoFocus={(event) => {
          const slug = pendingSingle.current;
          if (slug === null) return;
          event.preventDefault();
          pendingSingle.current = null;
          onAddSingle(slug);
        }}
        className="light-surface flex max-h-[88dvh] flex-col gap-0 overflow-hidden rounded-t-xl border-border bg-card p-0 sm:bottom-5 sm:mx-auto sm:w-[calc(100%_-_2rem)] sm:max-w-4xl sm:rounded-xl sm:border [&>button]:grid [&>button]:size-10 [&>button]:place-items-center [&>button]:rounded-full"
      >
        <SheetHeader className="shrink-0 space-y-1 border-b border-border px-4 py-4 pr-16 text-left sm:px-6 sm:pr-16">
          <SheetTitle className="font-display text-3xl font-bold leading-none sm:text-4xl">{product.name}</SheetTitle>
          <SheetDescription className="flex flex-wrap items-baseline gap-x-2 text-sm">
            <strong className="text-xl font-extrabold text-primary">{formatINR(CART_OFFER_REGULAR_PRICE, 0)}</strong>
            <span>30 ml single bottle</span>
          </SheetDescription>
        </SheetHeader>
        <div className="min-h-0 overflow-y-auto overscroll-contain">
          <div className="grid items-start md:grid-cols-2">
            <FragranceGallery product={product} />
            <ProductDescription product={product} />
          </div>
          <SingleFragranceRail
            bottles={bottles}
            onAdd={(slug) => {
              if (pendingSingle.current !== null) return;
              pendingSingle.current = slug;
              setOpen(false);
            }}
          />
        </div>
      </SheetContent>
    </Sheet>
  );
}

function FragranceGallery({ product }: { product: ProductWithVariants }) {
  const [api, setApi] = useState<CarouselApi>();
  const [activeSlide, setActiveSlide] = useState(0);
  const photos = [...new Set(productGallery(product))].map((src, index) => ({
    src,
    label: index === 0 ? "Bottle photo" : `Product photo ${index + 1}`,
    alt: index === 0 ? `Ittrafa ${product.name} perfume bottle` : `Ittrafa ${product.name}, view ${index + 1}`,
  }));
  const editorial = productEditorial[product.slug];
  if (editorial && !photos.some(({ src }) => src === editorial.image)) {
    photos.push({ src: editorial.image, label: "Lifestyle photo", alt: editorial.imageAlt });
  }
  const layers = fragranceLayers(product);
  const notesImage = giftBoxBottles[product.slug] ?? photos[0].src;
  const labels = photos.map(({ label }) => label);
  if (layers.length) labels.push("Fragrance notes");

  useEffect(() => {
    if (!api) return;
    const sync = () => setActiveSlide(api.selectedScrollSnap());
    sync();
    api.on("select", sync);
    api.on("reInit", sync);
    return () => {
      api.off("select", sync);
      api.off("reInit", sync);
    };
  }, [api]);

  return (
    <Carousel
      aria-label={`${product.name} photos and notes`}
      opts={{ align: "start" }}
      setApi={setApi}
      className="min-w-0 border-b border-border px-4 pt-4 md:border-r md:border-b-0 md:px-6 md:pt-6"
    >
      <CarouselContent className="-ml-2 touch-pan-y">
        {photos.map(({ src, label, alt }, index) => (
          <CarouselItem key={src} aria-label={label} aria-hidden={index !== activeSlide} className="pl-2">
            <div className="aspect-[4/3] overflow-hidden rounded-md bg-media">
              <img
                src={src}
                alt={alt}
                draggable={false}
                loading={index === 0 ? "eager" : "lazy"}
                decoding="async"
                className="size-full object-contain"
              />
            </div>
          </CarouselItem>
        ))}
        {layers.length > 0 && (
          <CarouselItem aria-label="Fragrance notes" aria-hidden={activeSlide !== photos.length} className="pl-2">
            <div className="grid aspect-[4/3] grid-cols-[minmax(0,2fr)_minmax(0,3fr)] items-center gap-2 rounded-md bg-highlight-soft p-3 sm:p-4">
              <img src={notesImage} alt="" draggable={false} loading="lazy" className="max-h-52 w-full object-contain" />
              <div className="min-w-0">
                <h3 className="font-display text-xl font-bold leading-tight sm:text-2xl">Fragrance notes</h3>
                <dl className="mt-2 space-y-2">
                  {layers.map(({ name, notes }) => (
                    <div key={name}>
                      <dt className="text-xs font-extrabold text-primary">{name} notes</dt>
                      <dd className="text-sm leading-snug text-foreground">{notes}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </CarouselItem>
        )}
      </CarouselContent>
      {labels.length > 1 && (
        <div className="flex min-h-11 flex-wrap items-center justify-between px-1">
          <p className="text-xs font-semibold text-muted-foreground" aria-live="polite">{labels[activeSlide]}</p>
          <div className="flex items-center" role="group" aria-label="Gallery slides">
            {labels.map((label, index) => (
              <button
                key={label}
                type="button"
                aria-label={`Show ${label.toLowerCase()}`}
                aria-current={index === activeSlide ? "true" : undefined}
                onClick={() => api?.scrollTo(index)}
                className="grid size-9 cursor-pointer place-items-center"
              >
                <span aria-hidden="true" className={`size-2 rounded-full ${index === activeSlide ? "bg-primary" : "bg-border"}`} />
              </button>
            ))}
          </div>
        </div>
      )}
    </Carousel>
  );
}
