import Link from "next/link";
import { getDb } from "@/db";
import { categories } from "@/db/schema";
import { ProductCreateForm } from "./ProductCreateForm";

export default function AdminProductCreatePage() {
  const db = getDb();
  const allCategories = db.select().from(categories).all();

  return (
    <div>
      <Link
        href="/admin/products"
        className="text-sm text-leaf-700 hover:underline"
      >
        ← Back to products
      </Link>
      <h1 className="mt-4 font-display text-2xl font-semibold text-leaf-900">
        Add product
      </h1>
      <div className="mt-6 rounded-lg border border-leaf-200 bg-white p-6">
        <ProductCreateForm
          categories={allCategories.map((c) => ({ id: c.id, name: c.name }))}
        />
      </div>
    </div>
  );
}
