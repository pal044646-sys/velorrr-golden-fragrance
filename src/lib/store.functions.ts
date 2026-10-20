import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

export type Product = Database["public"]["Tables"]["products"]["Row"];
export type Variant = Database["public"]["Tables"]["product_variants"]["Row"];
export type ProductWithVariants = Product & { product_variants: Variant[] };
export type StoreSettings = Database["public"]["Tables"]["store_settings"]["Row"];

function publicClient() {
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
  return createClient<Database>(process.env["SUPABASE_URL"]!, key, {
    auth: { persistSession: false, autoRefreshToken: false, storage: undefined },
    global: {
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) h.delete("Authorization");
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });
}

export const listProducts = createServerFn({ method: "GET" }).handler(async () => {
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
      product_variants: [...p.product_variants].sort((a, b) => a.sort_order - b.sort_order),
    } as ProductWithVariants;
  });

export const getSettings = createServerFn({ method: "GET" }).handler(async () => {
  const { data, error } = await publicClient().from("store_settings").select("*").eq("id", 1).single();
  if (error) throw new Error(error.message);
  return data as StoreSettings;
});
