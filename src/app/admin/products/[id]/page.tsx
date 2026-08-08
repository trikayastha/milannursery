import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { products, productVariants, categories } from "@/db/schema";
import { ProductEditForm } from "./ProductEditForm";

type PageProps = { params: Promise<{ id: string }> };

export default async function AdminProductEditPage({ params }: PageProps) {
  const { id } = await params;
  const db = getDb();
  const product = db.select().from(products).where(eq(products.id, id)).get();
  if (!product) notFound();

  const variants = db
    .select()
    .from(productVariants)
    .where(eq(productVariants.productId, id))
    .all();
  const allCategories = db.select().from(categories).all();
  const category = allCategories.find((c) => c.id === product.categoryId);

  return (
    <div>
      <div className="mb-6">
        <Link
          href="/admin/products"
          className="text-sm text-leaf-700 hover:underline"
        >
          ← Products
        </Link>
        <h1 className="mt-2 font-display text-2xl font-semibold text-leaf-900">
          Edit product
        </h1>
        <p className="mt-1 text-sm text-soil-700/70">{product.name}</p>
      </div>
      <ProductEditForm
        product={product}
        variants={variants}
        categories={allCategories}
        categorySlug={category?.slug ?? "default"}
      />
    </div>
  );
}
