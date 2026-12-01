import { createFileRoute, notFound } from "@tanstack/react-router";
import { ProductDetails } from "@/components/site/ProductDetails";
import { resolveImage } from "@/lib/product-images";
import { productQuery, productsQuery } from "@/lib/queries";
import { SITE_ORIGIN } from "@/lib/site-url";

export const Route = createFileRoute("/product/$slug")({
  loader: async ({ context, params }) => {
    const product = await context.queryClient.ensureQueryData(productQuery(params.slug));
    if (!product) throw notFound();

    const catalog = await context.queryClient.ensureQueryData(productsQuery()).catch(() => []);
    return { product, related: catalog.filter((item) => item.id !== product.id) };
  },
  head: ({ loaderData }) => {
    const product = loaderData?.product;
    return {
      meta: product
        ? [
            { title: `${product.name} Perfume | Ittrafa` },
            { name: "description", content: product.short_description },
            { property: "og:title", content: `${product.name} — Ittrafa` },
            { property: "og:description", content: product.short_description },
            { property: "og:type", content: "product" },
            { property: "og:image", content: new URL(resolveImage(product.image_url), SITE_ORIGIN).href },
            { name: "twitter:card", content: "summary_large_image" },
          ]
        : [{ title: "Unavailable — Ittrafa" }, { name: "robots", content: "noindex" }],
    };
  },
  component: ProductPage,
});

function ProductPage() {
  const { product, related } = Route.useLoaderData();
  return <ProductDetails key={product.id} product={product} related={related} />;
}
