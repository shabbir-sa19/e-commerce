import type { Metadata } from "next";
import { Suspense } from "react";
import BreadCrumb from "@/components/BreadCrumb";
import ProductDetails from "@/components/ProductDetails";
import { getProductMetadataBySlug } from "@/lib/server/products";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductMetadataBySlug(slug);
  return product ? { title: product.name, description: product.description } : {};
}

export default function ProductPage({ params }: Props) {
  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <BreadCrumb />
      <Suspense fallback={<ProductDetailsFallback />}>
        <ProductDetailsForRoute params={params} />
      </Suspense>
    </main>
  );
}

async function ProductDetailsForRoute({ params }: Props) {
  const { slug } = await params;
  return <ProductDetails slug={slug} />;
}

function ProductDetailsFallback() {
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
