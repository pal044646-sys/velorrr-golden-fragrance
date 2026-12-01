import { queryOptions } from "@tanstack/react-query";
import { getProduct, getSettings, listProducts, listReviews } from "./store.functions";

export const productsQuery = () =>
  queryOptions({ queryKey: ["products"], queryFn: () => listProducts(), staleTime: 60_000 });

export const productQuery = (slug: string) =>
  queryOptions({ queryKey: ["product", slug], queryFn: () => getProduct({ data: { slug } }), staleTime: 30_000 });

export const settingsQuery = () =>
  queryOptions({ queryKey: ["settings"], queryFn: () => getSettings(), staleTime: 60_000 });

export const reviewsQuery = (product?: string) =>
  queryOptions({
    queryKey: ["reviews", product ?? null],
    queryFn: () => listReviews({ data: { product } }),
    staleTime: 60_000,
  });
