import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import decemberHero from "@/assets/ittrafa-december-royal-oud.jpg";
import { productsQuery } from "@/lib/queries";
import { StructuredData } from "@/components/site/StructuredData";
import { siteUrl } from "@/lib/site-url";
import { FragranceSetSlides } from "@/components/site/FragranceSetSlides";
import { SignatureProductCard } from "@/components/site/ProductCard";
import { Reviews } from "@/components/site/Reviews";
import { Button } from "@/components/ui/button";
import { ArrowUpRight } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Ittrafa | Indian Perfume Brand & Oud Fragrances" },
      { name: "description", content: "Shop Ittrafa perfumes from India. Explore Royal Oud, Velvet Rose, Midnight Noir, Golden Aura and Ocean Veil, plus fragrance gift sets." },
      { property: "og:title", content: "Ittrafa — Leave a Lasting Impression" },
      { property: "og:description", content: "Explore Indian perfumes, from warm Royal Oud to fresh Ocean Veil, and shop fragrance gift sets." },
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
      <StructuredData data={{
        "@context": "https://schema.org",
        "@type": "WebSite",
        name: "Ittrafa",
        alternateName: "Itrafa",
        url: siteUrl("/"),
      }} />
      <section aria-label="Royal Oud campaign" className="bg-media">
        <img
          src={decemberHero}
          alt="Ittrafa Royal Oud perfume on a glossy red plinth with a white ribbon"
          width={1536}
          height={1024}
          fetchPriority="high"
          className="aspect-[4/5] w-full object-cover sm:aspect-[16/9]"
        />
      </section>
      <section className="bg-primary text-primary-foreground">
        <div className="mx-auto flex max-w-7xl flex-col items-start gap-5 px-5 py-8 md:flex-row md:items-end md:justify-between md:px-8 md:py-12">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-background">December Sale</p>
            <h1 className="mt-2 font-sans text-4xl font-extrabold leading-[0.95] tracking-tight sm:text-6xl lg:text-7xl">Make an entrance.</h1>
            <p className="mt-3 max-w-xl text-sm md:text-base">Find your signature scent. Try all five fragrances for ₹599 or pick up the 3-in-1 Combo for ₹900.</p>
          </div>
          <Button asChild size="lg" className="h-12 shrink-0 bg-background px-6 text-foreground hover:bg-card focus-visible:ring-background">
            <Link to="/offers">Shop December offers <ArrowUpRight aria-hidden="true" /></Link>
          </Button>
        </div>
      </section>
      <FragranceSetSlides products={products} />
      <section id="collection" className="mx-auto max-w-7xl scroll-mt-20 px-3 py-8 sm:px-5 md:px-8 md:py-12">
        <div className="mb-5 text-center">
          <p className="eyebrow mb-3">The collection</p>
          <h2 className="font-display text-3xl md:text-5xl">Five signatures</h2>
        </div>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">
          {products.map((product) => (
            <SignatureProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>
      <div className="light-surface bg-background text-center text-foreground">
        <div className="mx-auto max-w-7xl pb-8">
          <Reviews />
          <Link to="/our-story" className="text-xs uppercase tracking-[0.25em] text-primary hover:underline">Read our story</Link>
        </div>
      </div>
    </>
  );
}
