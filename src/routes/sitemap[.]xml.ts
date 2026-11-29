import { createFileRoute } from "@tanstack/react-router";
import { PUBLIC_PAGES, siteUrl } from "@/lib/site-url";

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        try {
          const { publicClient } = await import("@/integrations/supabase/public.server");
          const { data, error } = await publicClient()
            .from("products")
            .select("slug")
            .eq("active", true)
            .order("slug");
          if (error) throw error;

          const paths = [
            ...PUBLIC_PAGES,
            ...(data ?? []).filter(({ slug }) => slug.length > 0).map(({ slug }) => "/product/" + encodeURIComponent(slug)),
          ];
          const entries = paths.map((path) => "  <url><loc>" + siteUrl(path) + "</loc></url>");
          const xml = [
            '<?xml version="1.0" encoding="UTF-8"?>',
            '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
            ...entries,
            "</urlset>",
          ].join("\n");

          return new Response(xml, {
            headers: {
              "Content-Type": "application/xml; charset=utf-8",
              "Cache-Control": "public, max-age=300, s-maxage=300",
            },
          });
        } catch (error) {
          console.error("Could not generate sitemap", error);
          return new Response("Sitemap temporarily unavailable", {
            status: 503,
            headers: { "Cache-Control": "no-store", "Retry-After": "300" },
          });
        }
      },
    },
  },
});
