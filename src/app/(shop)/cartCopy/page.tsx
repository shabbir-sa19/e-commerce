"use client"
import { Button, buttonVariants } from "@/components/ui/button"
import { useCart } from "@/hooks/useCart"
import { formatPrice } from "@/lib/utils"
import { CartItem } from "@/types/types"
import { useQueryClient } from "@tanstack/react-query"
import { Minus, Plus, Trash2 } from "lucide-react"
import Image from "next/image"
import Link from "next/link"

export default function CartCopyPage() {
  const cart = useCart()
  const items = cart.data?.items || []

  if (cart.isPending) (
    <main className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      Loading...
    </main>
  )

  if (cart.error) {
    return (
      <main className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <p>{cart.error.message}</p>
      </main>
    )
  }

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <header>
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">Shopping bag</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Your bag</h1>
      </header>
      <div className="">
        <section className="mt-8">
          {items.length === 0 ? (
            <p className="mb-3 text-sm text-destructive" role="alert">
              Items Not Found!
            </p>
          ) : (
            <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
              <div>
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
                              onClick={() => cart.useUpdateCart.mutate({ productId: item.productId, quantity: item.quantity - 1 })}
                            >
                              <Minus aria-hidden="true" />
                            </Button>
                            <span className="w-8 text-center text-sm tabular-nums" aria-label="Quantity">{item.quantity}</span>
                            <Button
                              variant="ghost"
                              size="icon"
                              aria-label={`Increase ${item.name} quantity`}
                              disabled={item.quantity >= (item.stock ?? 99)}
                              onClick={() => cart.useUpdateCart.mutate({ productId: item._id, quantity: item.quantity - 1 })}
                            >
                              <Plus aria-hidden="true" />
                            </Button>
                          </div>
                          <p className="w-20 text-right text-sm font-medium">{formatPrice(item.priceMinor * item.quantity, item.currency)}</p>
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label={`Remove ${item.name} from bag`}
                            disabled={true}
                            onClick={() => cart.useRemoveCart.mutate({ productId: item.productId })}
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
                  {/* <span className="font-medium">{formatPrice(subtotal, items[0].currency)}</span> */}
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
            </div>
          )}
        </section>
      </div>
    </main>
  )
}