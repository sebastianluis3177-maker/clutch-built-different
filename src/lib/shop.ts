import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export type ProductSize = { size: string; stock: number; note: string };
export type Product = {
  id: string;
  name: string;
  description: string;
  price_cents: number;
  shipping_cents: number;
  images: { url: string; alt: string }[];
  sizes: ProductSize[];
  features: string[];
  active: boolean;
  sort: number;
};

export const money = (cents: number) => `$${(cents / 100).toFixed(cents % 100 ? 2 : 0)}`;

export function toProduct(row: Record<string, unknown>): Product {
  return {
    id: String(row["id"]),
    name: String(row["name"] ?? ""),
    description: String(row["description"] ?? ""),
    price_cents: Number(row["price_cents"] ?? 0),
    shipping_cents: Number(row["shipping_cents"] ?? 0),
    images: Array.isArray(row["images"]) ? (row["images"] as Product["images"]) : [],
    sizes: Array.isArray(row["sizes"]) ? (row["sizes"] as ProductSize[]) : [],
    features: Array.isArray(row["features"]) ? (row["features"] as string[]) : [],
    active: Boolean(row["active"]),
    sort: Number(row["sort"] ?? 0),
  };
}

export const productsQuery = queryOptions({
  queryKey: ["products", "public"],
  queryFn: async (): Promise<Product[]> => {
    const { data, error } = await supabase.from("products").select("*").eq("active", true).order("sort");
    if (error) throw error;
    return (data ?? []).map((r) => toProduct(r as unknown as Record<string, unknown>));
  },
});

export const orderStatuses = ["pending", "paid", "shipped", "delivered", "cancelled"] as const;
