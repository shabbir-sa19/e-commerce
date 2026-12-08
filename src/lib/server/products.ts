import "server-only";

import { cacheLife } from "next/cache";
import { connectToDatabase } from "@/lib/db";
import ProductModel from "@/models/Product";

export async function getProductMetadataBySlug(slug: string) {
  "use cache";
  cacheLife("hours");

  await connectToDatabase();
  const product = await ProductModel.findOne({
    slug: slug.toLowerCase(),
    status: "active",
  })
    .select("name description -_id")
    .lean()
    .exec();

  return product
    ? { name: product.name, description: product.description }
    : null;
}
