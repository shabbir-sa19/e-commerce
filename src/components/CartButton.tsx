"use client"
import { useShoppingCart } from '@/hooks/useShoppingCart'
import { buttonVariants } from './ui/button'
import { ShoppingCart } from 'lucide-react'
import Link from 'next/link'

export const CartButton = () => {
  const cart = useShoppingCart()
  const count = cart.items.reduce((total, item) => total + item.quantity, 0)

  return (
    <Link
      href={"/cart"}
      aria-label={count ? `Cart, ${count} items` : "Cart"}
      className={buttonVariants({ variant: 'outline', size: 'icon', className: "relative transition ease-in-out" })}
    >
      <ShoppingCart className="h-[1.75rem] w-[1.75rem]" />
      {count > 0 && (
        <span className="absolute -right-2 -top-2 flex size-5 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground">
          {count > 99 ? "99+" : count}
        </span>
      )}
    </Link>
  )
}