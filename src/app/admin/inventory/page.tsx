import Link from "next/link";
import { getDb } from "@/db";
import { productVariants, products } from "@/db/schema";
import { availableToSell, isOutOfStock } from "@/lib/inventory";
import { formatNPR } from "@/lib/utils";
import { StockAdjustForm } from "./StockAdjustForm";

function VariantRow({
  v,
  productName,
  productId,
}: {
  v: (typeof productVariants.$inferSelect);
  productName: string;
  productId: string;
}) {
  const available = availableToSell(v.onHand, v.reserved);
  const oos = isOutOfStock(v.onHand, v.reserved);

  return (
    <>
      <td className="px-4 py-3 font-mono text-xs text-soil-800">{v.sku}</td>
      <td className="px-4 py-3">
        <Link
          href={`/admin/products/${productId}`}
          className="text-soil-700 hover:text-leaf-800 hover:underline"
        >
          {productName}
        </Link>
      </td>
      <td className="px-4 py-3 text-soil-700">
        {v.sizeLabel}
        {v.colorLabel ? ` / ${v.colorLabel}` : ""}
      </td>
      <td className="px-4 py-3 text-soil-700">{v.onHand}</td>
      <td className="px-4 py-3 text-soil-700">{v.reserved}</td>
      <td
        className={`px-4 py-3 font-medium ${oos ? "text-red-600" : "text-leaf-800"}`}
      >
        {available}
      </td>
      <td className="px-4 py-3 text-soil-700">{formatNPR(v.price)}</td>
      <td className="px-4 py-3">
        <StockAdjustForm
          key={`${v.id}-${v.onHand}`}
          variantId={v.id}
          sku={v.sku}
          currentOnHand={v.onHand}
        />
      </td>
    </>
  );
}

function VariantCard({
  v,
  productName,
  productId,
}: {
  v: (typeof productVariants.$inferSelect);
  productName: string;
  productId: string;
}) {
  const available = availableToSell(v.onHand, v.reserved);
  const oos = isOutOfStock(v.onHand, v.reserved);

  return (
    <div className="rounded-lg border border-leaf-200 bg-white p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="font-mono text-xs text-soil-700">{v.sku}</p>
          <Link
            href={`/admin/products/${productId}`}
            className="mt-1 font-medium text-leaf-800 hover:underline"
          >
            {productName}
          </Link>
          <p className="mt-1 text-sm text-soil-700">
            {v.sizeLabel}
            {v.colorLabel ? ` / ${v.colorLabel}` : ""}
          </p>
        </div>
        <p className="text-sm font-medium text-leaf-800">
          {formatNPR(v.price)}
        </p>
      </div>
      <dl className="mt-3 grid grid-cols-3 gap-2 text-sm">
        <div>
          <dt className="text-xs text-soil-700/60">On hand</dt>
          <dd className="font-medium">{v.onHand}</dd>
        </div>
        <div>
          <dt className="text-xs text-soil-700/60">Reserved</dt>
          <dd className="font-medium">{v.reserved}</dd>
        </div>
        <div>
          <dt className="text-xs text-soil-700/60">Available</dt>
          <dd className={`font-medium ${oos ? "text-red-600" : "text-leaf-800"}`}>
            {available}
          </dd>
        </div>
      </dl>
      <div className="mt-4 border-t border-leaf-100 pt-4">
        <StockAdjustForm
          key={`${v.id}-${v.onHand}`}
          variantId={v.id}
          sku={v.sku}
          currentOnHand={v.onHand}
        />
      </div>
    </div>
  );
}

export default function AdminInventoryPage() {
  const db = getDb();
  const variants = db.select().from(productVariants).all();
  const allProducts = db.select().from(products).all();
  const productMap = Object.fromEntries(
    allProducts.map((p) => [p.id, { name: p.name, id: p.id }])
  );

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold text-leaf-900">
        Inventory
      </h1>
      <p className="mt-1 text-sm text-soil-700/70">
        {variants.length} variant{variants.length !== 1 ? "s" : ""}
      </p>

      {/* Mobile cards */}
      <div className="mt-6 space-y-4 md:hidden">
        {variants.length === 0 ? (
          <p className="text-center text-sm text-soil-700/60">No variants yet</p>
        ) : (
          variants.map((v) => {
            const product = productMap[v.productId];
            return (
              <VariantCard
                key={v.id}
                v={v}
                productName={product?.name ?? "—"}
                productId={product?.id ?? v.productId}
              />
            );
          })
        )}
      </div>

      {/* Desktop table */}
      <div className="mt-6 hidden overflow-hidden rounded-lg border border-leaf-200 bg-white md:block">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-leaf-100 bg-leaf-50/50">
            <tr>
              <th className="px-4 py-3 font-medium text-soil-800">SKU</th>
              <th className="px-4 py-3 font-medium text-soil-800">Product</th>
              <th className="px-4 py-3 font-medium text-soil-800">Size</th>
              <th className="px-4 py-3 font-medium text-soil-800">On hand</th>
              <th className="px-4 py-3 font-medium text-soil-800">Reserved</th>
              <th className="px-4 py-3 font-medium text-soil-800">Available</th>
              <th className="px-4 py-3 font-medium text-soil-800">Price</th>
              <th className="px-4 py-3 font-medium text-soil-800">Adjust</th>
            </tr>
          </thead>
          <tbody>
            {variants.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-4 py-8 text-center text-soil-700/60">
                  No variants yet
                </td>
              </tr>
            ) : (
              variants.map((v) => {
                const product = productMap[v.productId];
                return (
                  <tr
                    key={v.id}
                    className="border-b border-leaf-50 last:border-0"
                  >
                    <VariantRow
                      v={v}
                      productName={product?.name ?? "—"}
                      productId={product?.id ?? v.productId}
                    />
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
