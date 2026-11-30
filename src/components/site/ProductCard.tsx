import { Link } from "@tanstack/react-router";
import type { ProductWithVariants } from "@/lib/store.functions";
import { resolveImage } from "@/lib/product-images";

// Homepage/shop card: price intentionally hidden, revealed on the product page.
export function ProductCard({ product, priority = false }: { product: ProductWithVariants; priority?: boolean }) {
  return (
    <article className="group flex flex-col">
      <Link to="/product/$slug" params={{ slug: product.slug }} className="relative block overflow-hidden border border-border bg-card">
        <img
          src={resolveImage(product.image_url)}
          alt={`${product.name} perfume bottle by Ittrafa`}
          width={1024}
          height={1280}
          loading={priority ? "eager" : "lazy"}
          className="aspect-[4/5] w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
        />
        <span className="absolute left-3 top-3 border border-highlight/50 bg-background/70 px-2 py-1 text-[10px] uppercase tracking-[0.25em] text-highlight backdrop-blur">
          {product.family}
        </span>
      </Link>
      <div className="flex flex-1 flex-col gap-2 pt-5">
        <Link to="/product/$slug" params={{ slug: product.slug }}>
          <h3 className="font-display text-2xl text-foreground transition-colors group-hover:text-highlight">{product.name}</h3>
        </Link>
        <p className="text-sm leading-relaxed text-muted-foreground">{product.short_description}</p>
        <p className="text-xs text-foreground/70">
          <span className="text-highlight">Wear it for</span> · {product.occasion}
        </p>
        <Link
          to="/product/$slug"
          params={{ slug: product.slug }}
          className="mt-3 inline-flex w-fit items-center border border-highlight px-5 py-2.5 text-[11px] uppercase tracking-[0.25em] text-highlight transition-colors hover:bg-primary hover:text-primary-foreground"
        >
          Explore fragrance
        </Link>
      </div>
    </article>
  );
}
