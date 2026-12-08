"use client";

import { useUser } from "@clerk/nextjs";
import { useCart } from "@/lib/queries/cart";

export function useShoppingCart() {
  const { isLoaded, isSignedIn, user } = useUser();
  const query = useCart(isLoaded && Boolean(isSignedIn), user?.id);

  return {
    ...query,
    isLoaded,
    isSignedIn: Boolean(isSignedIn),
    items: query.data?.items ?? [],
  };
}
