"use client";

import Image from "next/image";
import Link from "next/link";
import { AddToCart } from "@/components/AddToCart";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { useProduct } from "@/lib/queries/products";
import { formatPrice } from "@/lib/utils";

export default function ProductDetails({ slug }: { slug: string }) {
  const productQuery = useProduct(slug);
  const product = productQuery.data;

  if (productQuery.isPending) {
    return (
      <div className="mt-8 grid animate-pulse gap-10 lg:grid-cols-2 lg:gap-16" aria-busy="true">
        <div className="aspect-square rounded-3xl bg-muted" />
        <div className="flex flex-col justify-center gap-5 py-2">
          <div className="h-4 w-24 rounded bg-muted" />
          <div className="h-10 w-3/4 rounded bg-muted" />
          <div className="h-7 w-32 rounded bg-muted" />
          <div className="h-20 w-full rounded bg-muted" />
          <div className="h-11 w-full max-w-sm rounded bg-muted" />
        </div>
      </div>
    );
  }

  if (productQuery.isError && !product) {
    return (
      <div role="alert" className="mt-8 rounded-2xl border border-destructive/40 bg-card px-6 py-12 text-center">
        <h1 className="text-xl font-semibold">We couldn&apos;t load this product.</h1>
        <p className="mt-2 text-sm text-muted-foreground">{productQuery.error.message}</p>
        <div className="mt-5 flex justify-center gap-3">
          <Button variant="outline" onClick={() => productQuery.refetch()}>Try again</Button>
          <Link className={buttonVariants({ variant: "outline" })} href="/shop">Browse the collection</Link>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="mt-8 rounded-2xl border border-dashed px-6 py-12 text-center">
        <h1 className="text-xl font-semibold">Product not found</h1>
        <Link className={`${buttonVariants({ variant: "outline" })} mt-5`} href="/shop">Browse the collection</Link>
      </div>
    );
  }

  return (
    <>
      {productQuery.isFetching && (
        <p className="mt-4 text-sm text-muted-foreground" role="status">Refreshing product details…</p>
      )}
      {productQuery.isError && (
        <p className="mt-4 text-sm text-destructive" role="status">
          The latest refresh failed. Showing saved product details. {productQuery.error.message}
        </p>
      )}
      <div className="mt-8 grid gap-10 lg:grid-cols-2 lg:gap-16">
        <div className="relative aspect-square overflow-hidden rounded-3xl bg-muted">
          <Image
            src={product.image}
            alt={product.name}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover"
          />
          {product.featured && (
            <Badge className="absolute left-4 top-4">Bestseller</Badge>
          )}
        </div>
        <section className="flex flex-col justify-center py-2">
          <Link href={`/shop?category=${encodeURIComponent(product.category)}`} className="text-sm text-muted-foreground transition-colors hover:text-foreground">
            {product.category}
          </Link>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">{product.name}</h1>
          <div className="mt-5 flex items-baseline gap-3">
            <p className="text-2xl font-semibold">{formatPrice(product.priceMinor, product.currency)}</p>
            {product.mrp > product.priceMinor && (
              <p className="text-base text-muted-foreground line-through">{formatPrice(product.mrp, product.currency)}</p>
            )}
          </div>
          <p className="mt-6 leading-7 text-muted-foreground">{product.description}</p>
          <p className={`mt-6 text-sm ${product.stock > 0 ? "text-emerald-700 dark:text-emerald-400" : "text-destructive"}`}>
            {product.stock > 0 ? `${product.stock} in stock` : "Currently out of stock"}
          </p>
          <div className="mt-5 max-w-sm">
            <AddToCart product={product} />
          </div>
          <p className="mt-4 text-xs text-muted-foreground">Secure checkout and shipping details are confirmed before payment.</p>
        </section>
      </div>
    </>
  );
}

