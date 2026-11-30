import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { productQuery } from "@/lib/queries";
import { productGallery, resolveImage } from "@/lib/product-images";
import { formatINR } from "@/lib/pricing";
import { StructuredData } from "@/components/site/StructuredData";
import { siteUrl, SITE_ORIGIN } from "@/lib/site-url";
import { useCart } from "@/lib/cart";
import { QtyStepper } from "@/components/site/CartDrawer";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/product/$slug")({
  loader: async ({ context, params }) => {
    const p = await context.queryClient.ensureQueryData(productQuery(params.slug));
    if (!p) throw notFound();
    return p;
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.name} Perfume | Ittrafa` },
          { name: "description", content: loaderData.short_description },
          { property: "og:title", content: `${loaderData.name} — Ittrafa` },
          { property: "og:description", content: loaderData.short_description },
          { property: "og:type", content: "product" },
          { property: "og:image", content: new URL(resolveImage(loaderData.image_url), SITE_ORIGIN).href },
          { name: "twitter:card", content: "summary_large_image" },
        ]
      : [{ title: "Unavailable — Ittrafa" }, { name: "robots", content: "noindex" }],
  }),
  component: ProductPage,
});

function ProductPage() {
  const { slug } = Route.useParams();
  const { data: p } = useSuspenseQuery(productQuery(slug));
  const cart = useCart();
  const navigate = useNavigate();
  const images = productGallery(p!);
  const [img, setImg] = useState(0);
  const [vid, setVid] = useState(p!.product_variants[0]?.id);
  const [qty, setQty] = useState(1);
  if (!p) return null;
  const url = siteUrl("/product/" + encodeURIComponent(p.slug));
  const v = p.product_variants.find((x) => x.id === vid);
  const inStock = !!v && v.stock > 0;

  const add = (go: boolean) => {
    if (!v) return;
    cart.add({ variantId: v.id, slug: p.slug, name: p.name, sizeLabel: v.size_label, unitPrice: v.price_paise, image: resolveImage(p.image_url), quantity: qty, stock: v.stock });
    if (go) navigate({ to: "/cart" });
    else { toast.success(`${p.name} added to your bag`); cart.setOpen(true); }
  };

  return (
    <div className="mx-auto grid max-w-7xl gap-12 px-5 py-12 md:grid-cols-2 md:px-8">
      <div>
        <img src={images[img]} alt={`${p.name} view ${img + 1}`} width={1024} height={1280} className="aspect-[4/5] w-full border border-border object-cover" />
        <StructuredData data={{
        "@context": "https://schema.org",
        "@type": "Product",
        name: p.name,
        description: p.short_description,
        image: images.map((image) => new URL(image, SITE_ORIGIN).href),
        brand: { "@type": "Brand", name: "Ittrafa" },
        url,
        offers: p.product_variants.map((variant) => ({
          "@type": "Offer",
          name: variant.size_label,
          price: (variant.price_paise / 100).toFixed(2),
          priceCurrency: "INR",
          availability: variant.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
          url,
        })),
      }} />
      <div className="mt-3 flex gap-3">
          {images.map((src, i) => (
            <button key={i} onClick={() => setImg(i)} aria-label={`Show image ${i + 1}`} className={`h-20 w-16 border ${i === img ? "border-highlight" : "border-border"}`}>
              <img src={src} alt="" className="h-full w-full object-cover" loading="lazy" />
            </button>
          ))}
        </div>
      </div>
      <div className="space-y-6">
        <p className="eyebrow">{p.family}</p>
        <h1 className="font-display text-5xl">{p.name}</h1>
        <p className="text-2xl text-highlight">{v ? formatINR(v.price_paise) : "—"}</p>
        <p className="text-foreground/80">{p.description.includes("[Placeholder description:") ? p.short_description : p.description || p.short_description}</p>
        <div>
          <p className="mb-2 text-xs uppercase tracking-[0.2em] text-muted-foreground">Size</p>
          <div className="flex gap-3">
            {p.product_variants.map((x) => (
              <button key={x.id} onClick={() => { setVid(x.id); setQty(1); }} className={`border px-4 py-2 text-sm ${x.id === vid ? "border-highlight text-highlight" : "border-border"}`}>
                {x.size_label}
              </button>
            ))}
          </div>
        </div>
        <p className={`text-sm ${inStock ? "text-success" : "text-destructive"}`}>{inStock ? (v!.stock <= 5 ? `Only ${v!.stock} left` : "In stock") : "Out of stock"}</p>
        <div className="flex flex-wrap items-center gap-3">
          <QtyStepper value={qty} max={v?.stock ?? 1} onChange={setQty} />
          <Button size="lg" variant="outline" disabled={!inStock} onClick={() => add(false)}>Add to cart</Button>
          <Button size="lg" variant="buy" disabled={!inStock} onClick={() => add(true)}>Buy now</Button>
        </div>
        <dl className="grid grid-cols-3 gap-4 border-y border-border py-5 text-sm">
          <div><dt className="eyebrow">Top</dt><dd className="mt-1">{p.top_notes}</dd></div>
          <div><dt className="eyebrow">Heart</dt><dd className="mt-1">{p.heart_notes}</dd></div>
          <div><dt className="eyebrow">Base</dt><dd className="mt-1">{p.base_notes}</dd></div>
        </dl>
        <ul className="space-y-2 text-sm text-foreground/80">
          <li><span className="text-highlight">Occasion:</span> {p.occasion}</li>
          <li><span className="text-highlight">Character:</span> {p.character}</li>
          {p.concentration && <li><span className="text-highlight">Concentration:</span> {p.concentration}</li>}
          {p.performance && <li><span className="text-highlight">Performance:</span> {p.performance}</li>}
          {p.ingredients && <li><span className="text-highlight">Ingredients:</span> {p.ingredients}</li>}
          {p.usage && <li><span className="text-highlight">How to use:</span> {p.usage}</li>}
          {p.safety && <li><span className="text-highlight">Safety:</span> {p.safety}</li>}
          <li><span className="text-highlight">Delivery:</span> Shipping charges are shown in your bag. See our <Link to="/shipping-policy" className="underline">shipping policy</Link> and <Link to="/returns" className="underline">returns policy</Link>.</li>
        </ul>
      </div>
    </div>
  );
}
