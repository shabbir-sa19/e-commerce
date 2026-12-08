"use client"

import { useAddCartItem } from '@/lib/queries/cart'
import type { Product } from '@/types/types'
import { useUser } from '@clerk/nextjs'
import { useState } from 'react'
import { Check, ShoppingBag } from 'lucide-react'
import Link from 'next/link'
import { Button, buttonVariants } from './ui/button'

type Props = {
  product: Pick<Product, '_id' | 'slug' | 'name' | 'image' | 'priceMinor' | 'currency' | 'stock'>
}

export const AddToCart = ({ product }: Props) => {
  const { isLoaded, isSignedIn } = useUser()
  const addCartItem = useAddCartItem()
  const [added, setAdded] = useState(false)

  const handleAddToCart = () => {
    setAdded(false)
    if (!isLoaded || !isSignedIn) return
    addCartItem.mutate(
      { product, quantity: 1 },
      { onSuccess: () => setAdded(true) },
    )
  }

  return (
    <div className="space-y-3">
      {!isLoaded ? (
        <Button className="w-full" size="lg" disabled>Loading account…</Button>
      ) : product.stock < 1 ? (
        <Button className="w-full" size="lg" disabled>Sold out</Button>
      ) : !isSignedIn ? (
        <Link href="/sign-in" className={buttonVariants({ size: "lg", className: "w-full" })}>
          Sign in to add to your bag
        </Link>
      ) : (
        <Button className="w-full" size="lg" onClick={handleAddToCart} disabled={addCartItem.isPending}>
          {addCartItem.isPending ? (
            "Adding to your bag…"
          ) : added ? (
            <><Check aria-hidden="true" /> Added to your bag</>
          ) : (
            <><ShoppingBag aria-hidden="true" /> Add to bag</>
          )}
        </Button>
      )}
      {added && (
        <Link href="/cart" className="block text-center text-sm font-medium text-primary underline-offset-4 hover:underline">
          View your bag
        </Link>
      )}
      {addCartItem.isError && (
        <p className="text-sm text-destructive" role="alert">{addCartItem.error.message}</p>
      )}
    </div>
  )
}