import Link from "next/link";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { products, productVariants, categories } from "@/db/schema";
import { availableToSell } from "@/lib/inventory";
import { formatNPR } from "@/lib/utils";

export default function AdminProductsPage() {
  const db = getDb();
  const allProducts = db.select().from(products).all();
  const allVariants = db.select().from(productVariants).all();
  const allCategories = db.select().from(categories).all();
  const catMap = Object.fromEntries(allCategories.map((c) => [c.id, c.name]));

  const variantsByProduct = allVariants.reduce<
    Record<string, typeof allVariants>
  >((acc, v) => {
    (acc[v.productId] ??= []).push(v);
    return acc;
  }, {});

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold text-leaf-900">
            Products
          </h1>
          <p className="mt-1 text-sm text-soil-700/70">
            {allProducts.length} product{allProducts.length !== 1 ? "s" : ""}
          </p>
        </div>
        <Link href="/admin/products/new" className="btn-primary">
          Add product
        </Link>
      </div>

      <div className="mt-6 overflow-hidden rounded-lg border border-leaf-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-leaf-100 bg-leaf-50/50">
            <tr>
              <th className="px-4 py-3 font-medium text-soil-800">Name</th>
              <th className="px-4 py-3 font-medium text-soil-800">Category</th>
              <th className="px-4 py-3 font-medium text-soil-800">Variants</th>
              <th className="px-4 py-3 font-medium text-soil-800">Stock</th>
              <th className="px-4 py-3 font-medium text-soil-800">Price range</th>
              <th className="px-4 py-3 font-medium text-soil-800">Published</th>
              <th className="px-4 py-3 font-medium text-soil-800">Actions</th>
            </tr>
          </thead>
          <tbody>
            {allProducts.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-soil-700/60">
                  No products yet
                </td>
              </tr>
            ) : (
              allProducts.map((product) => {
                const variants = variantsByProduct[product.id] ?? [];
                const totalStock = variants.reduce(
                  (s, v) => s + availableToSell(v.onHand, v.reserved),
                  0
                );
                const prices = variants.map((v) => v.price);
                const minPrice = prices.length ? Math.min(...prices) : 0;
                const maxPrice = prices.length ? Math.max(...prices) : 0;

                return (
                  <tr
                    key={product.id}
                    className="border-b border-leaf-50 last:border-0"
                  >
                    <td className="px-4 py-3 font-medium text-leaf-800">
                      {product.name}
                    </td>
                    <td className="px-4 py-3 text-soil-700">
                      {catMap[product.categoryId] ?? "—"}
                    </td>
                    <td className="px-4 py-3 text-soil-700">{variants.length}</td>
                    <td className="px-4 py-3 text-soil-700">{totalStock}</td>
                    <td className="px-4 py-3 text-soil-700">
                      {prices.length === 0
                        ? "—"
                        : minPrice === maxPrice
                          ? formatNPR(minPrice)
                          : `${formatNPR(minPrice)} – ${formatNPR(maxPrice)}`}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={
                          product.published
                            ? "text-leaf-700"
                            : "text-soil-700/50"
                        }
                      >
                        {product.published ? "Yes" : "No"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <Link
                        href={`/admin/products/${product.id}`}
                        className="text-sm text-leaf-700 hover:underline"
                      >
                        Edit
                      </Link>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
