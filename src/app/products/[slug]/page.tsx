import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { getProductBySlug } from "@/lib/catalog";
import { formatNPR } from "@/lib/utils";
import { sizePresetsForCategory } from "@/lib/product-options";
import { AddToCartPanel } from "@/components/store/AddToCartPanel";
import { AvailabilityNotifyForm } from "@/components/store/AvailabilityNotifyForm";
import { AccessoryUpsell } from "@/components/store/AccessoryUpsell";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) return { title: "Product" };
  return {
    title: product.seoTitle || product.name,
    description: product.seoDescription || product.description || undefined,
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    image: product.media.map((m) => m.url),
    offers: product.variants.map((v) => ({
      "@type": "Offer",
      sku: v.sku,
      price: v.price,
      priceCurrency: "NPR",
      availability: v.outOfStock
        ? "https://schema.org/OutOfStock"
        : "https://schema.org/InStock",
    })),
  };

  return (
    <div className="container-page py-10 sm:py-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="grid gap-10 lg:grid-cols-2">
        <div className="space-y-3">
          <div className="relative aspect-square overflow-hidden rounded-3xl bg-white shadow-soft">
            {product.media[0] && (
              <Image
                src={product.media[0].url}
                alt={product.media[0].alt || product.name}
                fill
                className="object-cover"
                sizes="600px"
                priority
              />
            )}
          </div>
          {product.videoUrl && (
            <a
              href={product.videoUrl}
              target="_blank"
              rel="noreferrer"
              className="text-sm text-leaf-700 underline"
            >
              Watch product video
            </a>
          )}
        </div>

        <div>
          <p className="text-sm uppercase tracking-wide text-leaf-700/70">
            {product.category?.name}
          </p>
          <h1 className="mt-2 font-display text-4xl text-soil-900">
            {product.name}
          </h1>
          <p className="mt-4 text-soil-700/80">{product.description}</p>

          {(product.careLight || product.careWater || product.careTemperature) && (
            <dl className="mt-6 grid gap-3 rounded-2xl bg-leaf-50 p-4 text-sm sm:grid-cols-3">
              {product.careLight && (
                <div>
                  <dt className="font-semibold text-leaf-900">Light</dt>
                  <dd className="mt-1 text-soil-700/80">{product.careLight}</dd>
                </div>
              )}
              {product.careWater && (
                <div>
                  <dt className="font-semibold text-leaf-900">Water</dt>
                  <dd className="mt-1 text-soil-700/80">{product.careWater}</dd>
                </div>
              )}
              {product.careTemperature && (
                <div>
                  <dt className="font-semibold text-leaf-900">Temperature</dt>
                  <dd className="mt-1 text-soil-700/80">
                    {product.careTemperature}
                  </dd>
                </div>
              )}
            </dl>
          )}

          <div className="mt-8">
            <AddToCartPanel
              productId={product.id}
              productName={product.name}
              imageUrl={product.media[0]?.url}
              colorEnabled={product.colorEnabled}
              sizePresets={sizePresetsForCategory(product.category?.slug)}
              variants={product.variants.map((v) => ({
                id: v.id,
                sizeLabel: v.sizeLabel,
                colorLabel: v.colorLabel,
                colorHex: (v as { colorHex?: string | null }).colorHex,
                price: v.price,
                available: v.available,
                outOfStock: v.outOfStock,
                sku: v.sku,
              }))}
            />
          </div>

          {(product.outOfStock ||
            product.seasonalStatus === "coming_soon" ||
            product.seasonalStatus === "off_season") && (
            <div className="mt-6 rounded-2xl border border-leaf-200 bg-white p-4">
              <p className="text-sm font-medium text-soil-900">
                Want a heads-up when this is available?
              </p>
              <AvailabilityNotifyForm
                productId={product.id}
                productName={product.name}
              />
            </div>
          )}
        </div>
      </div>

      {product.addons.length > 0 && (
        <section className="mt-10">
          <AccessoryUpsell
            addons={product.addons.filter(Boolean) as NonNullable<(typeof product.addons)[number]>[]}
            title="Complete the plant"
            subtitle="Add pots, soil, fertilizer or accessories in one tap."
          />
        </section>
      )}

      {product.similar.length > 0 && (
        <section className="mt-16">
          <h2 className="section-title">Similar plants</h2>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {product.similar.map((s) => (
              <Link
                key={s.id}
                href={`/products/${s.slug}`}
                className="overflow-hidden rounded-2xl bg-white shadow-soft"
              >
                <div className="relative aspect-[4/5]">
                  {s.imageUrl && (
                    <Image
                      src={s.imageUrl}
                      alt={s.name}
                      fill
                      className="object-cover"
                      sizes="250px"
                    />
                  )}
                </div>
                <div className="p-4">
                  <h3 className="font-display text-lg">{s.name}</h3>
                  <p className="mt-1 text-sm text-leaf-800">
                    from {formatNPR(s.price)}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
