import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import hero from "@/assets/hero.jpg";
import { productsQuery } from "@/lib/queries";
import { ProductCard } from "@/components/site/ProductCard";
import { Reviews } from "@/components/site/Reviews";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "VELORRR — Leave a Lasting Impression" },
      { name: "description", content: "Discover VELORRR luxury perfumes: Royal Oud, Velvet Rose, Midnight Noir, Golden Aura and Ocean Veil." },
      { property: "og:title", content: "VELORRR — Leave a Lasting Impression" },
      { property: "og:description", content: "Luxury perfumes crafted to be remembered." },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(productsQuery()),
  component: Home,
});

function Home() {
  const { data: products } = useSuspenseQuery(productsQuery());
  return (
    <>
      <section className="relative overflow-hidden border-b border-border">
        <img src={hero} alt="The VELORRR collection on black marble" width={1920} height={912} className="aspect-[4/3] w-full object-cover object-right md:absolute md:inset-0 md:aspect-auto md:h-full md:opacity-70" />
        <div className="relative mx-auto max-w-7xl px-5 pb-12 pt-8 md:px-8 md:py-28">
          <div className="max-w-lg fade-up md:rounded-none">
            <p className="eyebrow mb-4">Maison de parfum</p>
            <h1 className="font-display text-4xl leading-[1.05] md:text-7xl">Leave a <span className="text-gold-gradient">Lasting</span> Impression.</h1>
            <p className="mt-4 text-foreground/80">Five fragrances, each composed to linger long after you leave the room.</p>
            <a href="#collection" className="mt-7 inline-flex w-full justify-center bg-gold-gradient px-7 py-3.5 text-xs uppercase tracking-[0.25em] text-primary-foreground shadow-gold sm:w-auto">
              Discover your scent
            </a>
          </div>
        </div>
      </section>
      <section id="collection" className="mx-auto max-w-7xl px-5 py-14 md:px-8">
        <div className="mb-8 text-center">
          <p className="eyebrow mb-3">The collection</p>
          <h2 className="font-display text-3xl md:text-5xl">Five signatures</h2>
          <p className="mt-2 text-xs text-muted-foreground md:hidden">Swipe to explore →</p>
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
