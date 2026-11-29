import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { productsQuery } from "@/lib/queries";
import { ProductCard } from "@/components/site/ProductCard";
import { PageHeader } from "@/components/site/PageShell";

export const Route = createFileRoute("/shop")({
  validateSearch: (s: Record<string, unknown>): { q?: string } => ({ q: typeof s.q === "string" ? s.q : undefined }),
  head: () => ({
    meta: [
      { title: "Shop Perfumes Online in India | Ittrafa" },
      { name: "description", content: "Shop Royal Oud, Velvet Rose, Midnight Noir, Golden Aura and Ocean Veil from Ittrafa, an Indian perfume brand. Compare fragrance notes and bottle sizes." },
      { property: "og:title", content: "Shop Perfumes — Ittrafa" },
      { property: "og:description", content: "Shop the full Ittrafa fragrance collection." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(productsQuery()),
  component: Shop,
});

function Shop() {
  const { q } = Route.useSearch();
  const { data } = useSuspenseQuery(productsQuery());
  const term = q?.toLowerCase() ?? "";
  const list = term
    ? data.filter((p) => [p.name, p.family, p.short_description, p.top_notes, p.heart_notes, p.base_notes].join(" ").toLowerCase().includes(term))
    : data;
  return (
    <div className="mx-auto max-w-7xl px-5 pb-10 md:px-8">
      <PageHeader eyebrow="Shop" title="Shop Ittrafa Perfumes" intro={q ? `Results for “${q}”` : undefined} />
      {list.length === 0 ? (
        <p className="text-center text-muted-foreground">No fragrances match your search.</p>
      ) : (
        <div className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      )}
    </div>
  );
}
