"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useUser } from "@clerk/nextjs";
import type { CartItem, Product } from "@/types/types";
import { requestJson } from "./api";

export type ServerCart = {
  items: CartItem[];
  subtotalMinor: number;
};

export const cartKeys = {
  all: ["cart"] as const,
  current: (userId?: string) =>
    [...cartKeys.all, "current", userId ?? "anonymous"] as const,
};

async function fetchCart(): Promise<ServerCart> {
  return requestJson<ServerCart>("/api/cart");
}

function withItems(cart: ServerCart, items: CartItem[]): ServerCart {
  return {
    items,
    subtotalMinor: items.reduce(
      (subtotal, item) => subtotal + item.priceMinor * item.quantity,
      0,
    ),
  };
}

export function useCart(enabled = true, userId?: string) {
  return useQuery({
    queryKey: cartKeys.current(userId),
    queryFn: fetchCart,
    enabled,
    staleTime: 15_000,
  });
}

export function useAddCartItem() {
  const queryClient = useQueryClient();
  const { user } = useUser();
  const queryKey = cartKeys.current(user?.id);

  return useMutation({
    mutationFn: ({
      product,
      quantity,
    }: {
      product: Pick<
        Product,
        "_id" | "slug" | "name" | "image" | "priceMinor" | "currency" | "stock"
      >;
      quantity: number;
    }) => {
      if (!product._id) {
        throw new Error("This product cannot be added to your saved cart.");
      }
      return requestJson<ServerCart>("/api/cart", {
        method: "POST",
        body: JSON.stringify({ productId: product._id, quantity }),
      });
    },
    onMutate: async ({ product, quantity }) => {
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData<ServerCart>(queryKey);

      if (previous) {
        const existing = previous.items.find((item) => item.slug === product.slug);
        const addedItem: CartItem = {
          productId: product._id,
          slug: product.slug,
          name: product.name,
          image: product.image,
          priceMinor: product.priceMinor,
          currency: product.currency,
          quantity: existing ? existing.quantity + quantity : quantity,
          stock: product.stock,
        };
        const items = existing
          ? previous.items.map((item) =>
              item.slug === product.slug ? addedItem : item,
            )
          : [...previous.items, addedItem];
        queryClient.setQueryData(queryKey, withItems(previous, items));
      }

      return { previous };
    },
    onError: (_error, _variables, context) => {
      if (context?.previous) {
        queryClient.setQueryData(queryKey, context.previous);
      }
    },
    onSuccess: (cart) => queryClient.setQueryData(queryKey, cart),
    onSettled: () => queryClient.invalidateQueries({ queryKey }),
  });
}

export function useUpdateCartItem() {
  const queryClient = useQueryClient();
  const { user } = useUser();
  const queryKey = cartKeys.current(user?.id);

  return useMutation({
    mutationFn: ({
      productId,
      quantity,
    }: {
      productId: string;
      slug: string;
      quantity: number;
    }) =>
      requestJson<ServerCart>("/api/cart", {
        method: "PUT",
        body: JSON.stringify({ productId, quantity }),
      }),
    onMutate: async ({ slug, quantity }) => {
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData<ServerCart>(queryKey);
      if (previous) {
        const items = previous.items.map((item) =>
          item.slug === slug ? { ...item, quantity } : item,
        );
        queryClient.setQueryData(queryKey, withItems(previous, items));
      }
      return { previous };
    },
    onError: (_error, _variables, context) => {
      if (context?.previous) {
        queryClient.setQueryData(queryKey, context.previous);
      }
    },
    onSuccess: (cart) => queryClient.setQueryData(queryKey, cart),
    onSettled: () => queryClient.invalidateQueries({ queryKey }),
  });
}

export function useRemoveCartItem() {
  const queryClient = useQueryClient();
  const { user } = useUser();
  const queryKey = cartKeys.current(user?.id);

  return useMutation({
    mutationFn: (slug: string) =>
      requestJson<ServerCart>(`/api/cart?slug=${encodeURIComponent(slug)}`, {
        method: "DELETE",
      }),
    onMutate: async (slug) => {
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData<ServerCart>(queryKey);
      if (previous) {
        const items = previous.items.filter((item) => item.slug !== slug);
        queryClient.setQueryData(queryKey, withItems(previous, items));
      }
      return { previous };
    },
    onError: (_error, _slug, context) => {
      if (context?.previous) {
        queryClient.setQueryData(queryKey, context.previous);
      }
    },
    onSuccess: (cart) => queryClient.setQueryData(queryKey, cart),
    onSettled: () => queryClient.invalidateQueries({ queryKey }),
  });
}
