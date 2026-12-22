"use client";

import Image from "next/image";
import Link from "next/link";
import { AddToCart } from "@/components/AddToCart";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { formatPrice } from "@/lib/utils";
import { Product } from "@/types/types";
import { useQuery } from "@tanstack/react-query";


export default function ProductDetails({ slug }: { slug: string }) {
  const { isPending, data, error, refetch } = useQuery({
    queryKey: ["Product"],
    queryFn: async () => {
      const response = await fetch(`/api/products/${slug}`, {
        method: 'GET',
      });
      if (!response.ok) {
        console.log(response.status);
        throw new Error(response.statusText)
      }
      const result: Product = await response.json();
      return result
    },
  })

  if (isPending) {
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

  if (error) {
    return (
      <div role="alert" className="mt-8 rounded-2xl border border-destructive/40 bg-card px-6 py-12 text-center">
        <h1 className="text-xl font-semibold">We couldn&apos;t load this data.</h1>
        <p className="mt-2 text-sm text-muted-foreground">{error.message}</p>
        <div className="mt-5 flex justify-center gap-3">
          <Button variant="outline" onClick={() => refetch()}>Try again</Button>
          <Link className={buttonVariants({ variant: "outline" })} href="/shop">Browse the collection</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-8 grid gap-10 lg:grid-cols-2 lg:gap-16" >
      {data ? (
        <>
          <div className="relative aspect-square overflow-hidden rounded-3xl bg-muted">
            <Image
              src={data.image}
              alt={data.name}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
            {data.featured && (
              <Badge className="absolute left-4 top-4">Bestseller</Badge>
            )}
          </div>
          <section className="flex flex-col justify-center py-2">
            <Link href={`/shop?category=${encodeURIComponent(data.category)}`} className="text-sm text-muted-foreground transition-colors hover:text-foreground">
              {data.category}
            </Link>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">{data.name}</h1>
            <div className="mt-5 flex items-baseline gap-3">
              <p className="text-2xl font-semibold">{formatPrice(data.priceMinor, data.currency)}</p>
              {data.mrp > data.priceMinor && (
                <p className="text-base text-muted-foreground line-through">{formatPrice(data.mrp, data.currency)}</p>
              )}
            </div>
            <p className="mt-6 leading-7 text-muted-foreground">{data.description}</p>
            <p className={`mt-6 text-sm ${data.stock > 0 ? "text-emerald-700 dark:text-emerald-400" : "text-destructive"}`}>
              {data.stock > 0 ? `${data.stock} in stock` : "Currently out of stock"}
            </p>
            <div className="mt-5 max-w-sm">
              <AddToCart product={data} />
            </div>
            <p className="mt-4 text-xs text-muted-foreground">Secure checkout and shipping details are confirmed before payment.</p>
          </section>
        </>
      ) : (
        <div className="">{JSON.stringify(data, null, 2)}</div>
      )}
    </div>
  )
}

