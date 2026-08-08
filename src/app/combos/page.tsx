import Link from "next/link";
import Image from "next/image";
import { getPublishedCombos } from "@/lib/catalog";
import { formatNPR } from "@/lib/utils";

export const metadata = { title: "Combos" };

export default function CombosPage() {
  const combos = getPublishedCombos();
  return (
    <div className="container-page py-10 sm:py-14">
      <h1 className="section-title">Custom combos</h1>
      <p className="label-muted mt-2">
        Nursery-crafted sets with open, admin-set pricing.
      </p>
      <div className="mt-10 grid gap-6 md:grid-cols-2">
        {combos.map((c) => (
          <Link
            key={c.id}
            href={`/combos/${c.slug}`}
            className="overflow-hidden rounded-2xl bg-white shadow-soft"
          >
            <div className="relative aspect-[16/10]">
              {c.imageUrl && (
                <Image
                  src={c.imageUrl}
                  alt={c.name}
                  fill
                  className="object-cover"
                  sizes="500px"
                />
              )}
              {!c.purchasable && (
                <span className="absolute left-3 top-3 rounded bg-soil-900/80 px-2 py-1 text-xs text-white">
                  Currently unavailable
                </span>
              )}
            </div>
            <div className="p-5">
              <h2 className="font-display text-2xl">{c.name}</h2>
              <p className="mt-2 text-sm text-soil-700/75 line-clamp-2">
                {c.description}
              </p>
              <p className="mt-4 font-semibold text-leaf-800">
                {formatNPR(c.sellPrice)}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
