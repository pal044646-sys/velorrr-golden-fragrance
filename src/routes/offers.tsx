import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { productsQuery } from "@/lib/queries";
import { PageHeader } from "@/components/site/PageShell";
import { Reviews } from "@/components/site/Reviews";
import { GiftBoxOffer } from "@/components/site/GiftBoxOffer";
import { ComboCard } from "@/components/site/ComboCard";
import { COMBO_TYPES } from "@/lib/offers";

export const Route = createFileRoute("/offers")({
  head: () => ({
    meta: [
      { title: "Perfume Offers & Winter Gift Sets | Ittrafa" },
      { name: "description", content: "Shop the Ittrafa December sale. Explore the ₹900 3-in-1 Combo Pack and ₹1,499 Duo Pack." },
      { property: "og:title", content: "Combo Offers — Ittrafa" },
      { property: "og:description", content: "3 × 30 ml ₹900 · Any one ₹799 · Any two ₹1,499 · All five, one free." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(productsQuery()),
  component: Offers,
});

function Offers() {
  const { data: products } = useSuspenseQuery(productsQuery());

  return (
    <div className="mx-auto max-w-7xl px-5 pb-16 md:px-8">
      <PageHeader eyebrow="December Sale" title="Perfume Offers & Gift Sets" intro="Discover your next signature scent with the 3-in-1 Combo Pack, Duo Pack or Full Collection." />
      <div className="grid gap-8 md:grid-cols-2">
        {COMBO_TYPES.map((type) => {
          if (type === "box") return <GiftBoxOffer key={type} />;
          return <ComboCard key={type} type={type} products={products} />;
        })}
      </div>
      <div className="mt-16">
        <Reviews />
      </div>
    </div>
  );
}
