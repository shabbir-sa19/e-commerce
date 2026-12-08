"use client";

import { useShoppingCart } from "@/hooks/useShoppingCart";
import {
  useRemoveCartItem,
  useUpdateCartItem,
} from "@/lib/queries/cart";
import { formatPrice } from "@/lib/utils";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Button, buttonVariants } from "./ui/button";

export default function CartView() {
  const cart = useShoppingCart();
  const updateCartItem = useUpdateCartItem();
  const removeCartItem = useRemoveCartItem();
  const [actionError, setActionError] = useState<string>();
  const items = cart.items;
  const subtotal = items.reduce((sum, item) => sum + item.priceMinor * item.quantity, 0);
  const mutationPending = updateCartItem.isPending || removeCartItem.isPending;
  const mutationError = updateCartItem.error ?? removeCartItem.error;

  if (!cart.isLoaded || (cart.isSignedIn && cart.isPending)) {
    return (
      <div className="mt-8 space-y-4" aria-label="Loading saved cart" aria-busy="true">
        <div className="h-28 animate-pulse rounded-2xl bg-muted" />
        <div className="h-28 animate-pulse rounded-2xl bg-muted" />
      </div>
    );
  }

  if (!cart.isSignedIn) {
    return (
      <div className="mt-8 rounded-3xl border border-dashed bg-card px-6 py-16 text-center">
        <ShoppingBag className="mx-auto size-10 text-muted-foreground" aria-hidden="true" />
        <h2 className="mt-5 text-xl font-semibold">Sign in to view your bag</h2>
        <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
          Your bag is saved to your account and available across your devices.
        </p>
        <Link href="/sign-in" className={`${buttonVariants()} mt-6`}>
          Sign in
        </Link>
      </div>
    );
  }

  if (cart.isError && !cart.data) {
    return (
      <div role="alert" className="mt-8 rounded-2xl border border-destructive/40 bg-card px-6 py-12 text-center">
        <h2 className="text-xl font-semibold">We couldn’t load your saved bag.</h2>
        <p className="mt-2 text-sm text-muted-foreground">{cart.error.message}</p>
        <Button className="mt-5" variant="outline" onClick={() => cart.refetch()}>Try again</Button>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mt-8 rounded-3xl border border-dashed bg-card px-6 py-16 text-center">
        {cart.isFetching && (
          <p className="mb-3 text-sm text-muted-foreground" role="status">Refreshing your saved bag…</p>
        )}
        {cart.isError && (
          <p className="mb-3 text-sm text-destructive" role="status">
            The latest refresh failed. The saved bag may have changed. {cart.error.message}
          </p>
        )}
        <ShoppingBag className="mx-auto size-10 text-muted-foreground" aria-hidden="true" />
        <h2 className="mt-5 text-xl font-semibold">Your bag is waiting</h2>
        <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
          Find something thoughtful for your home and it will show up here.
        </p>
        <Link href="/shop" className={`${buttonVariants()} mt-6`}>
          Explore the collection
        </Link>
      </div>
    );
  }

  const updateQuantityForItem = (slug: string, productId: string | undefined, quantity: number) => {
    setActionError(undefined);
    if (!productId) {
      setActionError("This saved cart item is missing its product reference. Remove it and add it again.");
      return;
    }
    updateCartItem.mutate({ slug, productId, quantity });
  };

  const removeItem = (slug: string) => {
    setActionError(undefined);
    removeCartItem.mutate(slug);
  };

  return (
    <section className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
      <div>
        {cart.isFetching && (
          <p className="mb-3 text-sm text-muted-foreground" role="status">Refreshing your saved bag…</p>
        )}
        {cart.isError && (
          <p className="mb-3 text-sm text-destructive" role="status">
            The latest refresh failed. Showing saved cart data. {cart.error.message}
          </p>
        )}
        {(actionError || mutationError) && (
          <p className="mb-3 text-sm text-destructive" role="alert">
            {actionError ?? mutationError?.message}
          </p>
        )}
        <div className="divide-y rounded-2xl border bg-card px-4 sm:px-6">
          {items.map((item) => (
            <article key={item.slug} className="flex gap-4 py-5 sm:gap-6">
              <Link href="/shop" className="relative size-24 shrink-0 overflow-hidden rounded-xl bg-muted sm:size-32">
                <Image src={item.image} alt={item.name} fill sizes="128px" className="object-cover" />
              </Link>
              <div className="flex min-w-0 flex-1 flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div className="min-w-0">
                  <Link href="/shop" className="font-medium hover:text-primary">{item.name}</Link>
                  <p className="mt-1 text-sm text-muted-foreground">{formatPrice(item.priceMinor, item.currency)} each</p>
                </div>
                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <div className="flex items-center rounded-lg border">
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Decrease ${item.name} quantity`}
                      disabled={item.quantity <= 1 || mutationPending}
                      onClick={() => updateQuantityForItem(item.slug, item.productId, item.quantity - 1)}
                    >
                      <Minus aria-hidden="true" />
                    </Button>
                    <span className="w-8 text-center text-sm tabular-nums" aria-label="Quantity">{item.quantity}</span>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Increase ${item.name} quantity`}
                      disabled={item.quantity >= (item.stock ?? 99) || mutationPending}
                      onClick={() => updateQuantityForItem(item.slug, item.productId, item.quantity + 1)}
                    >
                      <Plus aria-hidden="true" />
                    </Button>
                  </div>
                  <p className="w-20 text-right text-sm font-medium">{formatPrice(item.priceMinor * item.quantity, item.currency)}</p>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Remove ${item.name} from bag`}
                    disabled={mutationPending}
                    onClick={() => removeItem(item.slug)}
                  >
                    <Trash2 aria-hidden="true" className="text-muted-foreground" />
                  </Button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
      <aside className="rounded-2xl border bg-card p-6 sm:p-8">
        <h2 className="text-lg font-semibold">Order summary</h2>
        <div className="mt-6 flex items-center justify-between border-b pb-4 text-sm">
          <span className="text-muted-foreground">Subtotal</span>
          <span className="font-medium">{formatPrice(subtotal, items[0].currency)}</span>
        </div>
        <p className="mt-4 text-sm leading-6 text-muted-foreground">
          Shipping and applicable taxes are confirmed before payment.
        </p>
        <Link href="/checkout" className={`${buttonVariants()} mt-6 w-full`}>
          Continue to checkout
        </Link>
        <p className="mt-4 text-center text-xs text-muted-foreground">
          Secure payment integration is not configured yet.
        </p>
      </aside>
    </section>
  );
}
