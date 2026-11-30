import { createFileRoute } from "@tanstack/react-router";
import { isRetailSize } from "@/lib/offers";
import { computeTotals } from "@/lib/pricing";
import { resolveImage } from "@/lib/product-images";
import { SITE_ORIGIN, siteUrl } from "@/lib/site-url";
import { getSettings, listProducts } from "@/lib/store.functions";

export const Route = createFileRoute("/google-shopping.xml")({
  server: {
    handlers: {
      GET: async () => {
        try {
          const [products, settings] = await Promise.all([listProducts(), getSettings()]);
          const items = products.flatMap((product) => {
            // Each listing uses the retail size shown when its product page opens.
            const variant = product.product_variants.find((item) => isRetailSize(item.size_label));
            if (!variant || variant.price_paise <= 0) return [];

            const { shipping } = computeTotals(
              [{ unitPrice: variant.price_paise, quantity: 1 }],
              settings,
            );
            const details = {
              id: variant.id,
              title: `Ittrafa ${product.name} Perfume ${variant.size_label}`,
              description: product.short_description,
              link: siteUrl("/product/" + encodeURIComponent(product.slug)),
              image_link: new URL(resolveImage(product.image_url), SITE_ORIGIN).href,
              condition: "new",
              availability: variant.stock > 0 ? "in_stock" : "out_of_stock",
              price: `${(variant.price_paise / 100).toFixed(2)} INR`,
              brand: "Ittrafa",
              product_type: `Perfume > ${product.family}`,
            };

            return [
              [
                "    <item>",
                ...Object.entries(details).map(
                  ([name, value]) => `      <g:${name}>${escapeXml(value)}</g:${name}>`,
                ),
                "      <g:shipping>",
                "        <g:country>IN</g:country>",
                `        <g:price>${(shipping / 100).toFixed(2)} INR</g:price>`,
                "      </g:shipping>",
                "    </item>",
              ].join("\n"),
            ];
          });

          const xml = [
            '<?xml version="1.0" encoding="UTF-8"?>',
            '<rss xmlns:g="http://base.google.com/ns/1.0" version="2.0">',
            "  <channel>",
            "    <title>Ittrafa Perfumes</title>",
            `    <link>${siteUrl("/")}</link>`,
            "    <description>Ittrafa retail perfume listings for India</description>",
            ...items,
            "  </channel>",
            "</rss>",
          ].join("\n");

          return new Response(xml, {
            headers: {
              "Content-Type": "application/rss+xml; charset=utf-8",
              "Cache-Control": "public, max-age=300, s-maxage=300",
              "X-Robots-Tag": "noindex",
            },
          });
        } catch (error) {
          console.error("Could not generate the Google Shopping feed", error);
          return new Response("Product catalog temporarily unavailable", {
            status: 503,
            headers: { "Cache-Control": "no-store", "Retry-After": "300" },
          });
        }
      },
    },
  },
});

function escapeXml(value: string) {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}
