import { notFound } from "next/navigation";
import Image from "next/image";
import { getComboBySlug } from "@/lib/catalog";
import { formatNPR } from "@/lib/utils";
import { AddComboButton } from "@/components/store/AddComboButton";

export default async function ComboDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const combo = getComboBySlug(slug);
  if (!combo) notFound();

  return (
    <div className="container-page py-10 sm:py-14">
      <div className="grid gap-10 lg:grid-cols-2">
        <div className="relative aspect-square overflow-hidden rounded-3xl bg-white shadow-soft">
          {combo.imageUrl && (
            <Image
              src={combo.imageUrl}
              alt={combo.name}
              fill
              className="object-cover"
              sizes="600px"
              priority
            />
          )}
        </div>
        <div>
          <h1 className="font-display text-4xl">{combo.name}</h1>
          <p className="mt-4 text-soil-700/80">{combo.description}</p>
          <p className="mt-6 font-display text-3xl text-leaf-800">
            {formatNPR(combo.sellPrice)}
          </p>
          {combo.compareAtPrice && (
            <p className="text-sm text-soil-700/60 line-through">
              {formatNPR(combo.compareAtPrice)}
            </p>
          )}
          <ul className="mt-6 space-y-2 rounded-2xl bg-leaf-50 p-4 text-sm">
            {combo.components.map((c) => (
              <li key={c.id} className="flex justify-between gap-3">
                <span>
                  {c.product?.name} × {c.quantity}
                </span>
                <span className={c.enough ? "text-leaf-700" : "text-red-700"}>
                  {c.enough ? "In stock" : "Short"}
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-6">
            <AddComboButton
              comboId={combo.id}
              title={combo.name}
              price={combo.sellPrice}
              imageUrl={combo.imageUrl || undefined}
              disabled={!combo.purchasable}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
