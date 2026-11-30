import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { makeComboCartLine, useCart } from "@/lib/cart";
import { acceptsComboVariant, FIXED_COMBO_PRICES } from "@/lib/offers";
import { formatINR } from "@/lib/pricing";
import type { ProductWithVariants } from "@/lib/store.functions";
import { resolveImage } from "@/lib/product-images";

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
        <span className="absolute left-3 top-3 border border-border bg-card px-2 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-highlight">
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

export function SignatureProductCard({ product }: { product: ProductWithVariants }) {
  const cart = useCart();
  const variants = product.product_variants.filter((v) =>
    acceptsComboVariant("one", v.size_label, product.slug),
  );
  const variant = variants.find((v) => v.stock > 0) ?? variants[0];
  const image = resolveImage(product.image_url);
  const offerPrice = FIXED_COMBO_PRICES.one;
  const discount = variant && offerPrice !== undefined && offerPrice < variant.price_paise
    ? Math.floor((1 - offerPrice / variant.price_paise) * 100)
    : 0;
  const price = discount > 0 ? offerPrice : variant?.price_paise;
  const add = () => {
    if (!variant || variant.stock < 1) return;
    const line = discount > 0
      ? makeComboCartLine("one", [{ p: product, v: variant }])
      : {
          variantId: variant.id,
          slug: product.slug,
          name: product.name,
          sizeLabel: variant.size_label,
          unitPrice: variant.price_paise,
          image,
          quantity: 1,
          stock: variant.stock,
        };
    if (!line) return;
    cart.add({ ...line, name: product.name });
    cart.setOpen(true);
  };

  return (
    <article className="flex min-w-0 flex-col overflow-hidden rounded-sm border border-border bg-card text-card-foreground">
      <Link to="/product/$slug" params={{ slug: product.slug }} className="block focus-visible:outline-offset-[-3px]">
        <div className="aspect-square bg-media">
          <img
            src={image}
            alt=""
            width={1024}
            height={1280}
            loading="lazy"
            className="h-full w-full object-contain"
          />
        </div>
        <div className="px-2.5 py-2 sm:px-3">
          <h3 className="font-sans text-sm font-bold sm:text-lg">{product.name}</h3>
          {variant && <p className="text-xs text-muted-foreground">{product.family} · {variant.size_label}</p>}
        </div>
      </Link>
      <div className="mt-auto flex flex-wrap items-baseline gap-x-2 gap-y-1 bg-price-strip px-2.5 py-2 text-price-foreground sm:px-3">
        {price !== undefined && <strong className="text-sm">{formatINR(price)}</strong>}
        {variant && discount > 0 && <>
          <del className="text-xs text-price-foreground/75">{formatINR(variant.price_paise)}</del>
          <span className="text-xs font-bold text-price-saving">{discount}% OFF</span>
        </>}
        {price === undefined && <span className="text-xs">Unavailable</span>}
      </div>
      <div className="p-2">
        <Button
          size="sm"
          aria-label={variant?.stock ? `Add ${product.name} to cart` : `${product.name} out of stock`}
          disabled={!variant?.stock}
          onClick={add}
          className="w-full font-bold"
        >
          {variant?.stock ? "Add to cart" : "Out of stock"}
        </Button>
      </div>
    </article>
  );
}
