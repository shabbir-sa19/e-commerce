"use client";

import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import ProductCollectionSkeleton from "@/components/ProductCollectionSkeleton";

import { formatPrice } from "@/lib/utils";
import { useQuery } from "@tanstack/react-query";
import { Product } from "@/types/types";

export default function ProductCollection({ category }: { category?: string }) {
  const { isPending, isError, isFetching, data, error, refetch } = useQuery<{ products: Product[] }>({
    queryKey: ["Products", category],
    queryFn: async () => {
      const url = category ? `/api/products?category=${category}&limit=10` : "/api/products";

      const response = await fetch(url, {
        method: 'GET',
      });

      if (!response.ok) {
        console.log(response.status);
      }
      const result = await response.json();
      console.log(result)
      return result
    },
  })

  if (isPending) {
    return <ProductCollectionSkeleton />
  }

  if (isError) {
    return (
      <div role="alert" className="rounded-2xl border border-destructive/40 bg-card px-6 py-12 text-center">
        <p className="mt-2 text-sm text-muted-foreground">{error.message}</p>
        <Button className="mt-5" variant="outline" onClick={() => refetch()}>
          <p className="text-lg font-medium">We couldn&apos;t load the collection.</p>
          Try again
        </Button>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {data.products.map((product, index) => (
        <article key={product.slug} className="group min-w-0">
          <Link href={`/${product.category}/${product.slug}`} className="block">
            <div className="relative aspect-4/5 overflow-hidden rounded-2xl bg-muted">
              <Image
                src={product.image}
                alt={product.name}
                fill
                loading={index === 0 ? "eager" : "lazy"}
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
              {product.featured && (
                <Badge className="absolute left-3 top-3">Bestseller</Badge>
              )}
            </div>
            <div className="flex items-start justify-between gap-4 pt-4">
              <div className="min-w-0">
                <p className="text-sm text-muted-foreground">{product.category}</p>
                <h2 className="mt-1 truncate font-medium transition-colors group-hover:text-primary">{product.name}</h2>
              </div>
              <div className="shrink-0 text-right">
                <p className="font-medium">{formatPrice(product.priceMinor, product.currency)}</p>
                {product.mrp > product.priceMinor && (
                  <p className="text-sm text-muted-foreground line-through">{formatPrice(product.mrp, product.currency)}</p>
                )}
              </div>
            </div>
          </Link>
        </article>
      ))}
    </div>
  )

  // return (
  //   <div>
  //     {isPending ? (
  //       <ProductCollectionSkeleton />
  //     ) : isError && !data?.products ? (
  //       <div role="alert" className="rounded-2xl border border-destructive/40 bg-card px-6 py-12 text-center">
  //         <p className="text-lg font-medium">We couldn&apos;t load the collection.</p>
  //         <p className="mt-2 text-sm text-muted-foreground">{error.message}</p>
  //         <Button className="mt-5" variant="outline" onClick={() => refetch()}>
  //           Try again
  //         </Button>
  //       </div>
  //     ) : data?.products?.length === 0 ? (
  //       <div className="rounded-2xl border border-dashed bg-card px-6 py-20 text-center">
  //         {isFetching && (
  //           <p className="mb-3 text-sm text-muted-foreground" role="status">Refreshing the collection…</p>
  //         )}
  //         {isError && (
  //           <p className="mb-3 text-sm text-destructive" role="status">
  //             The latest refresh failed. Showing the saved collection. {error.message}
  //           </p>
  //         )}
  //         <p className="text-lg font-medium">Our collection is being prepared.</p>
  //         <p className="mt-2 text-sm text-muted-foreground">Please check back soon.</p>
  //       </div>
  //     ) : (
  //       <>
  //         {isFetching && (
  //           <p className="mb-4 text-sm text-muted-foreground" role="status">Refreshing the collection…</p>
  //         )}
  //         {isError && data?.products && (
  //           <p className="mb-4 text-sm text-destructive" role="status">
  //             The latest refresh failed. Showing the saved collection. {error.message}
  //           </p>
  //         )}
  //         <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
  //           {data?.products?.map((product, index) => (
  //             <article key={product.slug} className="group min-w-0">
  //               <Link href={`/${product.category}/${product.slug}`} className="block">
  //                 <div className="relative aspect-4/5 overflow-hidden rounded-2xl bg-muted">
  //                   <Image
  //                     src={product.image}
  //                     alt={product.name}
  //                     fill
  //                     loading={index === 0 ? "eager" : "lazy"}
  //                     sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
  //                     className="object-cover transition-transform duration-500 group-hover:scale-105"
  //                   />
  //                   {product.featured && (
  //                     <Badge className="absolute left-3 top-3">Bestseller</Badge>
  //                   )}
  //                 </div>
  //                 <div className="flex items-start justify-between gap-4 pt-4">
  //                   <div className="min-w-0">
  //                     <p className="text-sm text-muted-foreground">{product.category}</p>
  //                     <h2 className="mt-1 truncate font-medium transition-colors group-hover:text-primary">{product.name}</h2>
  //                   </div>
  //                   <div className="shrink-0 text-right">
  //                     <p className="font-medium">{formatPrice(product.priceMinor, product.currency)}</p>
  //                     {product.mrp > product.priceMinor && (
  //                       <p className="text-sm text-muted-foreground line-through">{formatPrice(product.mrp, product.currency)}</p>
  //                     )}
  //                   </div>
  //                 </div>
  //               </Link>
  //             </article>
  //           ))}
  //         </div>
  //       </>
  //     )}
  //   </div>
  // );
}
