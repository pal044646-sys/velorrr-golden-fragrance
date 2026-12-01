import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { isRetailSize } from "./offers";
import type { Database } from "@/integrations/supabase/types";

export type Product = Database["public"]["Tables"]["products"]["Row"];
export type Variant = Database["public"]["Tables"]["product_variants"]["Row"];
export type ProductWithVariants = Product & { product_variants: Variant[] };
export type StoreSettings = Database["public"]["Tables"]["store_settings"]["Row"];

export const listProducts = createServerFn({ method: "GET" }).handler(async () => {
  const { publicClient } = await import("@/integrations/supabase/public.server");
  const { data, error } = await publicClient()
    .from("products")
    .select("*, product_variants(*)")
    .eq("active", true)
    .order("sort_order");
  if (error) throw new Error(error.message);
  return (data ?? []).map((p) => ({
    ...p,
    product_variants: [...p.product_variants].sort((a, b) => a.sort_order - b.sort_order),
  })) as ProductWithVariants[];
});

export const getProduct = createServerFn({ method: "GET" })
  .inputValidator((d: { slug: string }) => ({ slug: String(d.slug).slice(0, 120) }))
  .handler(async ({ data }) => {
    const { publicClient } = await import("@/integrations/supabase/public.server");
    const { data: p, error } = await publicClient()
      .from("products")
      .select("*, product_variants(*)")
      .eq("slug", data.slug)
      .eq("active", true)
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!p) return null;
    return {
      ...p,
      product_variants: p.product_variants
        .filter((variant) => isRetailSize(variant.size_label))
        .sort((a, b) => a.sort_order - b.sort_order),
    } as ProductWithVariants;
  });

// Settings are admin-only in the database; only storefront-facing fields are served here.
export const getSettings = createServerFn({ method: "GET" }).handler(async () => {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin.from("store_settings").select("*").eq("id", 1).single();
  if (error) throw new Error("Could not load store settings");
  return data as StoreSettings;
});

const reviewSchema = z.object({
  name: z.string().trim().min(1).max(60),
  city: z.string().trim().max(60).nullable().default(null),
  product: z.string().trim().min(1).max(120).nullable().default(null),
  rating: z.number().int().min(1).max(5),
  text: z.string().trim().min(5).max(600).refine((t) => !/(https?:\/\/|www\.)/i.test(t), "Links are not allowed"),
});

const reviewFilter = z.object({
  product: z.string().trim().min(1).max(120).optional(),
  includeSummary: z.boolean().optional(),
});

export const listReviews = createServerFn({ method: "GET" })
  .inputValidator((data: unknown) => reviewFilter.parse(data ?? {}))
  .handler(async ({ data: { product, includeSummary } }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const query = supabaseAdmin
      .from("customer_reviews")
      .select("id, name, city, product, rating, text")
      .order("created_at", { ascending: false })
      .limit(30);

    const [recent, breakdown] = await Promise.all([
      product ? query.eq("product", product) : query,
      product && includeSummary ? Promise.all([5, 4, 3, 2, 1].map(async (rating) => {
        const { count, error } = await supabaseAdmin
          .from("customer_reviews")
          .select("rating", { count: "exact", head: true })
          .eq("product", product)
          .eq("rating", rating);
        if (error || count === null) throw new Error("Could not load rating counts");
        return { rating, count };
      })) : null,
    ]);

    if (recent.error) throw new Error("Could not load reviews");
    const reviews = recent.data ?? [];
    if (!breakdown) return reviews;

    const total = breakdown.reduce((sum, row) => sum + row.count, 0);
    return {
      reviews,
      summary: {
        breakdown,
        total,
        average: total > 0
          ? breakdown.reduce((sum, { rating, count }) => sum + rating * count, 0) / total
          : null,
      },
    };
  });

export const submitReview = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => reviewSchema.parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    if (data.product) {
      const { data: product, error } = await supabaseAdmin
        .from("products")
        .select("id")
        .eq("name", data.product)
        .eq("active", true)
        .limit(1)
        .maybeSingle();
      if (error || !product) return { ok: false };
    }
    const { error } = await supabaseAdmin.from("customer_reviews").insert({ ...data, city: data.city || null });
    return { ok: !error };
  });
