"use client";

import { useQuery } from "@tanstack/react-query";
import type { Product } from "@/types/types";
import { requestJson } from "./api";

export type ProductFilters = {
  category?: string;
  query?: string;
  limit?: number;
};

export type ProductCollection = {
  products: Product[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};

export const productKeys = {
  all: ["products"] as const,
  lists: () => [...productKeys.all, "list"] as const,
  list: (filters: ProductFilters) =>
    [...productKeys.lists(), filters] as const,
  details: () => [...productKeys.all, "detail"] as const,
  detail: (slug: string) => [...productKeys.details(), slug] as const,
};

export async function fetchProducts(
  filters: ProductFilters = {},
): Promise<ProductCollection> {
  const params = new URLSearchParams({
    limit: String(filters.limit ?? 50),
  });
  if (filters.category) params.set("category", filters.category);
  if (filters.query) params.set("q", filters.query);

  return requestJson<ProductCollection>(`/api/products?${params.toString()}`);
}

export async function fetchProduct(slug: string): Promise<Product> {
  return requestJson<Product>(`/api/products/${encodeURIComponent(slug)}`);
}

export function useProducts(filters: ProductFilters = {}) {
  return useQuery({
    queryKey: productKeys.list(filters),
    queryFn: () => fetchProducts(filters),
    staleTime: 60_000,
  });
}

export function useProduct(slug: string) {
  return useQuery({
    queryKey: productKeys.detail(slug),
    queryFn: () => fetchProduct(slug),
    enabled: Boolean(slug),
    staleTime: 60_000,
  });
}
