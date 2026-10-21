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
        <img src={hero} alt="The VELORRR collection on black marble" width={1920} height={912} className="absolute inset-0 h-full w-full object-cover object-right opacity-70" />
        <div className="relative mx-auto max-w-7xl px-5 py-20 md:px-8 md:py-28">
          <div className="max-w-lg fade-up">
            <p className="eyebrow mb-5">Maison de parfum</p>
            <h1 className="font-display text-5xl leading-[1.05] md:text-7xl">Leave a <span className="text-gold-gradient">Lasting</span> Impression.</h1>
            <p className="mt-6 text-foreground/80">Five fragrances, each composed to linger long after you leave the room.</p>
            <a href="#collection" className="mt-8 inline-flex bg-gold-gradient px-7 py-3.5 text-xs uppercase tracking-[0.25em] text-primary-foreground shadow-gold">
              Discover your scent
            </a>
          </div>
        </div>
      </section>
      <section id="collection" className="mx-auto max-w-7xl px-5 py-16 md:px-8">
        <div className="mb-10 text-center">
          <p className="eyebrow mb-3">The collection</p>
          <h2 className="font-display text-4xl md:text-5xl">Five signatures</h2>
        </div>
        <div className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((p, i) => <ProductCard key={p.id} product={p} priority={i < 3} />)}
        </div>
        <div className="mt-14 text-center">
          <Reviews />
          <Link to="/our-story" className="text-xs uppercase tracking-[0.25em] text-gold hover:underline">Read our story</Link>
        </div>
      </section>
    </>
  );
}
