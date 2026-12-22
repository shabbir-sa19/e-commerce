"use client";

import { formatPrice } from "@/lib/utils";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Button, buttonVariants } from "./ui/button";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Skeleton } from "./ui/skeleton";
import { Cart } from "@/types/types";
import mongoose from "mongoose";

type CartProp = {
  productId: string | mongoose.Types.ObjectId | undefined,
  quantity?: number | undefined
}
export default function CartView() {
  const queryClient = useQueryClient()
  const [actionError, setActionError] = useState<string>();
  const { data, error, isPending, status, refetch } = useQuery({
    queryKey: [""],
    queryFn: (): Cart => {
      return {
        userId: "test-001",
        items: []
      }
    }
  })
  const useUpdateCartItem = useMutation({
    mutationFn: async ({ productId, quantity }: CartProp) => {
    },
    onError: (error) => {
      setActionError(error.message)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [""] })
    },
  })
  const useRemoveCartItem = useMutation({
    mutationFn: async ({ productId }: CartProp) => {
      return
    },
    onError: (error) => {
      setActionError(error.message)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [""] })
    },
  })

  const items = data?.items || []
  const subtotal = items.reduce((sum, item) => sum + item.priceMinor * item.quantity, 0);

  if (isPending) {
    return (
      <div className="mt-8 space-y-4" aria-label="Loading saved cart" aria-busy="true">
        <Skeleton className="h-28 animate-pulse rounded-2xl" />
        <Skeleton className="h-28 animate-pulse rounded-2xl" />
      </div>
    );
  }

  if (error) {
    return (
      <div role="alert" className="mt-8 rounded-2xl border border-destructive/40 bg-card px-6 py-12 text-center">
        <h2 className="text-xl font-semibold">We couldn&apos;t load your saved bag.</h2>
        <p className="mt-2 text-sm text-muted-foreground">{error.message}</p>
        <Button className="mt-5" variant="outline" onClick={() => refetch()}>Try again</Button>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mt-8 rounded-3xl border border-dashed bg-card px-6 py-16 text-center">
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

  const updateQuantityForItem = (productId: string | undefined, quantity: number) => {
    setActionError(undefined);
    if (!productId) {
      setActionError("This saved cart item is missing its product reference. Remove it and add it again.");
      return;
    }
    useUpdateCartItem.mutate({ productId, quantity });
  };

  const removeItem = (productId: string | undefined) => {
    setActionError(undefined);
    useRemoveCartItem.mutate({ productId });
  };

  return (
    <section className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
      <div>
        {(actionError) && (
          <p className="mb-3 text-sm text-destructive" role="alert">
            {actionError}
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
                      disabled={item.quantity <= 1}
                      onClick={() => updateQuantityForItem(item.productId, item.quantity - 1)}
                    >
                      <Minus aria-hidden="true" />
                    </Button>
                    <span className="w-8 text-center text-sm tabular-nums" aria-label="Quantity">{item.quantity}</span>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Increase ${item.name} quantity`}
                      disabled={item.quantity >= (item.stock ?? 99)}
                      onClick={() => updateQuantityForItem(item.productId, item.quantity + 1)}
                    >
                      <Plus aria-hidden="true" />
                    </Button>
                  </div>
                  <p className="w-20 text-right text-sm font-medium">{formatPrice(item.priceMinor * item.quantity, item.currency)}</p>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Remove ${item.name} from bag`}
                    disabled={useRemoveCartItem.isPending}
                    onClick={() => removeItem(item.productId)}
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
