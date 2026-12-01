import { Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ChevronRight, Clock3, Gift, Star, UsersRound } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { QtyStepper } from "@/components/site/CartDrawer";
import { SignatureProductCard } from "@/components/site/ProductCard";
import { ProductCatalog, ProductDescription, ProductFaqs, ProductNotes, ProductUse } from "@/components/site/ProductInformation";
import { Reviews } from "@/components/site/Reviews";
import { StructuredData } from "@/components/site/StructuredData";
import { Button } from "@/components/ui/button";
import { useCart } from "@/lib/cart";
import { CART_OFFER_REGULAR_PRICE, COMBOS, FIXED_COMBO_PRICES } from "@/lib/offers";
import { formatINR } from "@/lib/pricing";
import { productEditorial } from "@/lib/product-editorial";
import { productGallery, resolveImage } from "@/lib/product-images";
import { reviewsQuery } from "@/lib/queries";
import { SITE_ORIGIN, siteUrl } from "@/lib/site-url";
import type { ProductWithVariants } from "@/lib/store.functions";

const giftBoxCount = COMBOS.box.count;
const giftBoxRegularPrice = giftBoxCount * CART_OFFER_REGULAR_PRICE;
const giftBoxPrice = FIXED_COMBO_PRICES.box;
const giftBoxSaving = giftBoxPrice === undefined ? 0 : giftBoxRegularPrice - giftBoxPrice;
const giftBoxDiscount = Math.floor(giftBoxSaving * 100 / giftBoxRegularPrice);

export function ProductDetails({
  product,
  related,
}: {
  product: ProductWithVariants;
  related: ProductWithVariants[];
}) {
  const cart = useCart();
  const navigate = useNavigate();
  const { data: reviewData } = useQuery(reviewsQuery(product.name));
  const [selectedId, setSelectedId] = useState(product.product_variants[0]?.id);
  const [quantity, setQuantity] = useState(1);
  const images = productGallery(product);
  const editorial = productEditorial[product.slug];
  const photos = [...new Set(images)].map((src, index) => ({
    src,
    alt: index === 0 ? `Ittrafa ${product.name} perfume bottle` : `Ittrafa ${product.name} product photo ${index + 1}`,
  }));
  if (editorial) photos.push({ src: editorial.image, alt: editorial.imageAlt });
  const variant = product.product_variants.find((item) => item.id === selectedId)
    ?? product.product_variants[0];
  const canBuy = !!variant && variant.stock > 0;
  const url = siteUrl("/product/" + encodeURIComponent(product.slug));
  const reviewSummary = reviewData?.summary;
  const purchaseText = variant && canBuy
    ? `Add to cart · ${formatINR(variant.price_paise * quantity)}`
    : "Out of stock";

  function addToCart(goToCheckout = false) {
    if (!variant || variant.stock < 1) return;

    cart.add({
      variantId: variant.id,
      slug: product.slug,
      name: product.name,
      sizeLabel: variant.size_label,
      unitPrice: variant.price_paise,
      image: resolveImage(product.image_url),
      quantity,
      stock: variant.stock,
    });

    if (goToCheckout) {
      void navigate({ to: "/cart" });
    } else {
      toast.success(`${product.name} added to your bag`);
      cart.setOpen(true);
    }
  }

  return (
    <div className="light-surface bg-background text-foreground">
      <StructuredData data={{
        "@context": "https://schema.org",
        "@type": "Product",
        name: product.name,
        description: product.short_description,
        image: images.map((image) => new URL(image, SITE_ORIGIN).href),
        brand: { "@type": "Brand", name: "Ittrafa" },
        url,
        offers: product.product_variants.map((item) => ({
          "@type": "Offer",
          name: item.size_label,
          price: (item.price_paise / 100).toFixed(2),
          priceCurrency: "INR",
          availability: item.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
          url,
        })),
      }} />

      <div className="mx-auto max-w-7xl">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 border-b border-border px-4 py-3 text-xs text-muted-foreground md:px-7">
          <Link to="/" className="hover:text-primary">Home</Link>
          <ChevronRight aria-hidden="true" className="size-3" />
          <Link to="/shop" className="hover:text-primary">Perfumes</Link>
          <ChevronRight aria-hidden="true" className="size-3" />
          <span aria-current="page" className="font-semibold text-foreground">{product.name}</span>
        </nav>

        <div className="grid gap-y-4 pb-8 md:grid-cols-2 md:grid-rows-[auto_1fr] md:items-start md:gap-x-10 md:gap-y-6 md:px-7 md:py-8">
          <header className="px-4 pt-4 md:col-start-2 md:row-start-1 md:px-0 md:pt-1">
            <p className="eyebrow">{product.family} fragrance{variant ? ` · ${variant.size_label}` : ""}</p>
            <h1 className="mt-1 font-display text-4xl font-semibold leading-tight md:text-6xl">{product.name}</h1>
            <a href="#product-reviews" className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline">
              <Star aria-hidden="true" className="size-4 fill-current" />
              {reviewSummary && reviewSummary.average !== null
                ? `${reviewSummary.average.toFixed(2)} (${reviewSummary.total} ${reviewSummary.total === 1 ? "review" : "reviews"})`
                : "Customer reviews"}
            </a>
          </header>

          <div className="md:col-start-1 md:row-span-2 md:row-start-1">
            <ProductGallery name={product.name} images={images} performance={product.performance} unisex={!!editorial} />
          </div>

          <div className="space-y-5 px-4 md:col-start-2 md:row-start-2 md:px-0">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
              <div>
                {variant && <p className="text-3xl font-bold leading-tight tabular-nums">{formatINR(variant.price_paise)}</p>}
                <p className={`mt-1 text-xs font-semibold ${canBuy ? "text-success" : "text-destructive"}`}>
                  {canBuy && variant.stock <= 5 ? `Only ${variant.stock} left` : canBuy ? "In stock" : "Out of stock"}
                </p>
              </div>
              {variant && <QtyStepper value={quantity} max={variant.stock} onChange={setQuantity} />}
            </div>

            {product.product_variants.length > 0 && (
              <fieldset>
                <legend className="mb-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">Bottle size</legend>
                <div className="flex flex-wrap gap-2">
                  {product.product_variants.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      aria-pressed={item.id === variant?.id}
                      onClick={() => { setSelectedId(item.id); setQuantity(1); }}
                      className="rounded-sm border border-border px-4 py-2 text-sm font-semibold aria-pressed:border-primary aria-pressed:bg-highlight-soft aria-pressed:text-primary"
                    >
                      {item.size_label}
                    </button>
                  ))}
                </div>
              </fieldset>
            )}

            <div className="flex flex-wrap gap-2">
              <Button size="lg" variant="outline" className="hidden md:inline-flex" disabled={!canBuy} onClick={() => addToCart()}>
                Add to cart
              </Button>
              <Button size="lg" variant="buy" disabled={!canBuy} onClick={() => addToCart(true)}>
                Buy now
              </Button>
            </div>

            <Link to="/gift-box" className="group flex items-center overflow-hidden rounded-md border border-primary/40 bg-highlight-soft text-foreground hover:border-primary">
              <span className="flex w-20 shrink-0 flex-col items-center self-stretch justify-center border-r border-primary/20 px-1 py-3 text-primary sm:w-24">
                {giftBoxDiscount > 0 ? (
                  <>
                    <span className="text-2xl leading-none font-extrabold tabular-nums sm:text-3xl">{giftBoxDiscount}%</span>
                    <span className="mt-1 text-[11px] leading-none font-bold tracking-wider">OFF</span>
                  </>
                ) : <Gift aria-hidden="true" className="size-6" />}
              </span>
              <span className="min-w-0 flex-1 px-3 py-3">
                <span className="block leading-tight font-bold group-hover:text-primary">Explore perfume gift sets</span>
                {giftBoxPrice !== undefined && (
                  <span className="mt-1 block text-xs font-semibold text-foreground">
                    {giftBoxCount} × 30 ml for {formatINR(giftBoxPrice, 0)}
                    {giftBoxSaving > 0 && <span className="text-primary"> · Save {formatINR(giftBoxSaving, 0)}</span>}
                  </span>
                )}
                {giftBoxSaving > 0 && (
                  <span className="mt-0.5 block text-[11px] text-muted-foreground">
                    Compared with {formatINR(giftBoxRegularPrice, 0)} at regular bottle prices
                  </span>
                )}
              </span>
              <ChevronRight aria-hidden="true" className="mr-2 size-4 shrink-0 text-primary sm:mr-3" />
            </Link>
          </div>
        </div>

        <ProductNotes product={product} />
        <ProductDescription product={product} />
        <ProductCatalog product={product} />
        <Reviews productName={product.name} photos={photos} />
        <ProductUse product={product} />
        <ProductFaqs product={product} />

        {related.length > 0 && (
          <section aria-labelledby="product-recommendations" className="px-4 py-8 md:px-7 md:py-10">
            <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
              <h2 id="product-recommendations" className="font-sans text-2xl font-extrabold md:text-4xl">YOU MAY ALSO LIKE</h2>
              <Link to="/shop" className="text-sm font-semibold text-primary hover:underline">Shop all perfumes</Link>
            </div>
            <div
              tabIndex={0}
              role="region"
              aria-label="Other Ittrafa perfumes"
              className="grid auto-cols-[minmax(10rem,48%)] grid-flow-col snap-x snap-mandatory gap-3 overflow-x-auto pb-3 [scrollbar-width:thin] sm:auto-cols-[minmax(11rem,35%)] md:auto-cols-fr md:grid-flow-row md:grid-cols-4 md:gap-4 md:overflow-visible [&>article]:snap-start"
            >
              {related.map((item) => <SignatureProductCard key={item.id} product={item} />)}
            </div>
          </section>
        )}
      </div>

      <aside
        data-product-purchase-bar
        aria-label="Add this fragrance to your cart"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-card px-4 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_20px_rgb(36_19_24/0.06)] md:hidden"
      >
        <div className="flex h-[var(--mobile-nav-height)] items-center">
          <Button variant="buy" size="lg" className="w-full font-bold" disabled={!canBuy} onClick={() => addToCart()}>
            {purchaseText}
          </Button>
        </div>
      </aside>
    </div>
  );
}

function ProductGallery({ name, images, performance, unisex }: {
  name: string;
  images: string[];
  performance: string;
  unisex: boolean;
}) {
  const [active, setActive] = useState(0);
  const wearTime = performance.trim();

  return (
    <div>
      <div className="overflow-hidden bg-media md:rounded-md md:border md:border-border">
        <img
          src={images[active]}
          alt={active === 0 ? `Ittrafa ${name} perfume bottle` : `Ittrafa ${name}, view ${active + 1}`}
          width={1024}
          height={1280}
          fetchPriority={active === 0 ? "high" : undefined}
          className="aspect-[4/5] max-h-[52svh] w-full object-contain md:max-h-none"
        />
      </div>
      {(wearTime || unisex) && (
        <div className="border-b border-border bg-highlight-soft px-4 py-2.5 md:mt-2 md:rounded-md md:border">
          <p className="flex items-center gap-2 text-xs font-bold tracking-wide text-primary">
            {wearTime
              ? <Clock3 aria-hidden="true" className="size-4" />
              : <UsersRound aria-hidden="true" className="size-4" />}
            {wearTime || "Unisex fragrance"}
          </p>
        </div>
      )}
      {images.length > 1 && (
        <div className="mt-3 flex gap-2 overflow-x-auto px-4 pb-1 md:px-0">
          {images.map((image, index) => (
            <button
              type="button"
              key={`${image}-${index}`}
              onClick={() => setActive(index)}
              aria-label={`Show product image ${index + 1}`}
              aria-pressed={index === active}
              className="size-16 shrink-0 overflow-hidden rounded-sm border border-border bg-media aria-pressed:border-primary aria-pressed:ring-1 aria-pressed:ring-primary"
            >
              <img src={image} alt="" loading="lazy" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
