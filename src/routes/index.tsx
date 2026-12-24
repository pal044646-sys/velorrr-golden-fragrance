import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import decemberHero from "@/assets/ittrafa-december-royal-oud.jpg";
import brandLogo from "@/assets/ittrafa-logo.jpg";
import { productsQuery } from "@/lib/queries";
import { StructuredData } from "@/components/site/StructuredData";
import { siteUrl, SOCIAL_PROFILES } from "@/lib/site-url";
import { ComboCard } from "@/components/site/ComboCard";
import { GiftBoxOffer } from "@/components/site/GiftBoxOffer";
import { NewYearGifting } from "@/components/site/NewYearGifting";
import { FaqList } from "@/components/site/FaqList";
import { SignatureProductCard } from "@/components/site/ProductCard";
import { Reviews } from "@/components/site/Reviews";
import { Button } from "@/components/ui/button";
import { ArrowUpRight } from "lucide-react";

const homeUrl = siteUrl("/");
const storeId = `${homeUrl}#store`;

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Ittrafa Perfumes | Indian Oud, Fragrances & Gift Sets" },
      { name: "description", content: "Shop Ittrafa (इत्राफा), an Indian perfume brand. Explore Royal Oud, floral and fresh fragrances, and perfume gift sets for men, women and family." },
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
        "@graph": [
          {
            "@type": "WebSite",
            name: "Ittrafa",
            alternateName: ["इत्राफा", "Itrafa", "Ittrafa Perfumes"],
            url: homeUrl,
            publisher: { "@id": storeId },
          },
          {
            "@type": "OnlineStore",
            "@id": storeId,
            name: "Ittrafa",
            alternateName: "इत्राफा",
            url: homeUrl,
            logo: new URL(brandLogo, homeUrl).href,
            sameAs: Object.values(SOCIAL_PROFILES),
            description: "Indian perfume brand offering oud, floral and fresh fragrances, and perfume gift sets.",
          },
        ],
      }} />
      <section className="bg-campaign text-foreground">
        <div className="mx-auto flex max-w-7xl flex-col items-start gap-5 px-5 py-8 md:flex-row md:items-end md:justify-between md:px-8 md:py-12">
          <div>
            <p className="eyebrow font-bold">December Sale</p>
            <h1 className="mt-3 font-sans text-4xl font-extrabold leading-none tracking-tight sm:text-6xl lg:text-7xl">Make an entrance.</h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground md:text-base">Choose three 30 ml fragrances for ₹900 with the Combo Pack or two full-size fragrances for ₹1,499 with the Duo Pack.</p>
          </div>
          <Button asChild size="lg" className="h-11 shrink-0 rounded-full px-6 font-bold">
            <Link to="/" hash="packs">Shop both packs <ArrowUpRight aria-hidden="true" /></Link>
          </Button>
        </div>
      </section>
      <section aria-label="Royal Oud campaign" className="bg-media">
        <img
          src={decemberHero}
          alt="Ittrafa Royal Oud perfume on a glossy red plinth with a white ribbon"
          width={1536}
          height={1024}
          fetchPriority="high"
          className="aspect-[5/6] w-full object-cover sm:aspect-[16/9]"
        />
      </section>
      <NewYearGifting products={products} />
      <div className="bg-offer-band px-4 py-8 md:py-12">
        <div id="packs" className="mx-auto grid max-w-6xl scroll-mt-32 gap-6 md:grid-cols-2">
          <GiftBoxOffer home />
          <ComboCard type="two" products={products} />
        </div>
      </div>
      <section id="collection" className="mx-auto max-w-7xl scroll-mt-32 px-3 py-8 sm:px-5 md:px-8 md:py-12">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
          <h2 className="font-display text-3xl md:text-5xl">Five signatures</h2>
          <Link to="/shop" className="inline-flex items-center gap-1 text-sm font-bold text-primary hover:underline">
            Shop all <ArrowUpRight aria-hidden="true" className="size-4" />
          </Link>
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
      <section aria-labelledby="home-faqs" className="light-surface border-t border-border bg-background py-9 md:py-12">
        <div className="mx-auto max-w-3xl px-5">
          <h2 id="home-faqs" className="mb-5 font-display text-3xl text-primary md:text-4xl">Order &amp; delivery FAQs</h2>
          <FaqList />
        </div>
      </section>
    </>
  );
}
