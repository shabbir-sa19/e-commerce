"use client"

import type { Cart, CartItem, Product } from '@/types/types'
import { useAuth, useUser } from '@clerk/nextjs'
import { useState } from 'react'
import { Check, ShoppingBag } from 'lucide-react'
import Link from 'next/link'
import { Button, buttonVariants } from './ui/button'
import { QueryClient, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Skeleton } from './ui/skeleton'

type Props = {
  product: Pick<Product, '_id' | 'slug' | 'name' | 'image' | 'priceMinor' | 'currency' | 'stock'>
}

export const AddToCart = ({ product }: Props) => {
  const { userId, isSignedIn, getToken } = useAuth()
  const [added, setAdded] = useState(false)
  const queryClient = useQueryClient()
  const { data, error, isPending } = useQuery({
    queryKey: ["cart"],
    queryFn: async () => {
      const token = await getToken()
      const response = await fetch(`/api/cart`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      if (!response.ok) {
        throw new Error(response.statusText)
      }
      const result: Cart = await response.json();
      return result
    },
  })

  const updateCart = useMutation({
    mutationFn: async ({ productId, quantity }: { productId: any, quantity: number }) => {

    },
    onSuccess: async () => {
      queryClient.invalidateQueries({ queryKey: ["cart"] })
    }
  })

  const handleAddToCart = () => {
    setAdded(true)

  }

  if (!isSignedIn) (
    <Link href="/sign-in" className={buttonVariants({ size: "lg", className: "w-full" })}>
      Sign in to add to your bag
    </Link>
  )

  if (isPending) {
    return (
      <Button className={"w-full"} size={'lg'}>Loading...</Button>
    );
  }
  if (error) {
    return (
      <Button className={"w-full"} size={'lg'} disabled>{error.message}</Button>
    );
  }
  return (
    <div className="space-y-3">
      {data.items?.length === 0 ? (
        <Button className="w-full" size="lg" disabled>Sold out</Button>
      ) : (
        <Button className="w-full" size="lg" onClick={handleAddToCart} disabled={isPending}>
          {isPending ? (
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
      {error && (
        <p className="text-sm text-destructive" role="alert">{error}</p>
      )}
    </div>
  )
}