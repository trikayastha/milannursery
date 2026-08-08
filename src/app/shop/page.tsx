import Link from "next/link";
import Image from "next/image";
import { getProductCards, getPublishedCategories } from "@/lib/catalog";
import { formatNPR } from "@/lib/utils";

export const metadata = { title: "Shop" };

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string }>;
}) {
  const sp = await searchParams;
  const categories = getPublishedCategories();
  const products = getProductCards({
    categorySlug: sp.category,
    q: sp.q,
  });

  return (
    <div className="container-page py-10 sm:py-14">
      <h1 className="section-title">Shop</h1>
      <p className="label-muted mt-2">Find plants and essentials for your home.</p>

      <form className="mt-8 flex flex-col gap-3 sm:flex-row">
        <input
          name="q"
          defaultValue={sp.q || ""}
          placeholder="Search plants…"
          className="input-field"
        />
        <select
          name="category"
          defaultValue={sp.category || ""}
          className="input-field sm:max-w-xs"
        >
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
        <button type="submit" className="btn-primary">
          Filter
        </button>
      </form>

      <div className="mt-6 flex flex-wrap gap-2">
        <Link
          href="/shop"
          className={`rounded-full px-3 py-1.5 text-sm ${
            !sp.category ? "bg-leaf-700 text-white" : "bg-white text-leaf-800"
          }`}
        >
          All
        </Link>
        {categories.map((c) => (
          <Link
            key={c.id}
            href={`/shop?category=${c.slug}`}
            className={`rounded-full px-3 py-1.5 text-sm ${
              sp.category === c.slug
                ? "bg-leaf-700 text-white"
                : "bg-white text-leaf-800"
            }`}
          >
            {c.name}
          </Link>
        ))}
      </div>

      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((p) => (
          <Link
            key={p.id}
            href={`/products/${p.slug}`}
            className="overflow-hidden rounded-2xl bg-white shadow-soft"
          >
            <div className="relative aspect-[4/5]">
              {p.imageUrl && (
                <Image
                  src={p.imageUrl}
                  alt={p.name}
                  fill
                  className="object-cover"
                  sizes="350px"
                />
              )}
              {p.outOfStock && (
                <span className="absolute left-3 top-3 rounded bg-soil-900/80 px-2 py-1 text-xs text-white">
                  Out of Stock
                </span>
              )}
            </div>
            <div className="p-4">
              <p className="text-xs uppercase tracking-wide text-leaf-700/70">
                {p.categoryName}
              </p>
              <h2 className="mt-1 font-display text-xl">{p.name}</h2>
              <p className="mt-1 font-medium text-leaf-800">
                from {formatNPR(p.fromPrice)}
              </p>
            </div>
          </Link>
        ))}
      </div>
      {products.length === 0 && (
        <p className="mt-10 text-soil-700/70">No products match your filters.</p>
      )}
    </div>
  );
}
