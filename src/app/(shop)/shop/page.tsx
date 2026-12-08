import { Suspense } from "react";
import ProductCollection from "@/components/ProductCollection";
import ProductCollectionSkeleton from "@/components/ProductCollectionSkeleton";

type Props = { searchParams: Promise<{ category?: string | string[] }> };

export default function ProductsPage({ searchParams }: Props) {
  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <header className="mb-10 flex flex-col gap-3 sm:mb-12">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">The collection</p>
        <h1 className="max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">Made for your everyday routine</h1>
        <p className="max-w-xl text-muted-foreground">
          Thoughtful objects, honest materials, and small details that make a space feel like yours.
        </p>
      </header>
      <Suspense fallback={<ProductCollectionSkeleton />}>
        <ProductsForSearchParams searchParams={searchParams} />
      </Suspense>
    </section>
  );
}

async function ProductsForSearchParams({ searchParams }: Props) {
  const { category } = await searchParams;
  const selectedCategory = Array.isArray(category) ? category[0] : category;
  return <ProductCollection category={selectedCategory} />;
}