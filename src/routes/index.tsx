import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import hero from "@/assets/hero.jpg";
import film from "@/assets/videos/velorrr-film.mp4.asset.json";
import { productsQuery } from "@/lib/queries";
import { ProductCard } from "@/components/site/ProductCard";
import { Reviews } from "@/components/site/Reviews";
import { Button } from "@/components/ui/button";
import { ArrowUpRight } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "VELORRR — Leave a Lasting Impression" },
      { name: "description", content: "Discover VELORRR luxury perfumes: Royal Oud, Velvet Rose, Midnight Noir, Golden Aura and Ocean Veil." },
      { property: "og:title", content: "VELORRR — Leave a Lasting Impression" },
      { property: "og:description", content: "Luxury perfumes crafted to be remembered." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(productsQuery()),
  component: Home,
});

function Home() {
  const { data: products } = useSuspenseQuery(productsQuery());
  return (
    <>
      <section className="relative -mt-[81px] h-[100svh] overflow-hidden">
        <video
          src={film.url}
          poster={hero}
          autoPlay
          muted
          loop
          playsInline
          aria-label="VELORRR fragrance film"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-background via-background/60 to-transparent pb-px">
          <div className="mx-auto flex max-w-7xl flex-col items-center gap-5 px-5 pb-10 pt-20 text-center md:flex-row md:items-end md:justify-between md:px-8 md:pb-14 md:text-left">
            <div>
              <h2 className="font-display text-3xl md:text-5xl">Leave a lasting impression.</h2>
              <p className="mt-2 max-w-xl text-sm text-foreground/70 md:text-base">Five fragrances. A signature that is entirely yours.</p>
            </div>
            <Button asChild size="lg" className="h-12 shrink-0 px-6 text-xs shadow-gold">
              <a href="#collection">Discover your scent <ArrowUpRight aria-hidden="true" /></a>
            </Button>
          </div>
        </div>
      </section>
      <section id="collection" className="mx-auto max-w-7xl px-5 py-14 md:px-8">
        <div className="mb-8 text-center">
          <p className="eyebrow mb-3">The collection</p>
          <h2 className="font-display text-3xl md:text-5xl">Five signatures</h2>
        </div>
        <div className="-mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-4 [scrollbar-width:none] md:mx-0 md:grid md:grid-cols-2 md:gap-x-8 md:gap-y-14 md:overflow-visible md:px-0 lg:grid-cols-3">
          {products.map((p, i) => (
            <div key={p.id} className="w-[78%] shrink-0 snap-start md:w-auto">
              <ProductCard product={p} priority={i < 3} />
            </div>
          ))}
        </div>
        <div className="mt-14 text-center">
          <Reviews />
          <Link to="/our-story" className="text-xs uppercase tracking-[0.25em] text-gold hover:underline">Read our story</Link>
        </div>
      </section>
    </>
  );
}
