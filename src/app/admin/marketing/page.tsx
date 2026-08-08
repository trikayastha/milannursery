import { getDb } from "@/db";
import { banners, combos } from "@/db/schema";
import { formatNPR } from "@/lib/utils";
import { BannerCreateForm, BannerEditor } from "./BannerEditor";

export default function AdminMarketingPage() {
  const db = getDb();
  const allBanners = db.select().from(banners).all();
  const allCombos = db.select().from(combos).all();

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold text-leaf-900">
        Marketing
      </h1>
      <p className="mt-1 text-sm text-soil-700/70">Banners and combo offers</p>

      <section className="mt-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-leaf-800">Banners</h2>
          <BannerCreateForm />
        </div>
        <div className="mt-4 space-y-6">
          {allBanners.length === 0 ? (
            <p className="text-sm text-soil-700/60">No banners yet</p>
          ) : (
            allBanners.map((banner) => (
              <div
                key={banner.id}
                className="rounded-lg border border-leaf-200 bg-white p-5"
              >
                <BannerEditor banner={banner} />
              </div>
            ))
          )}
        </div>
      </section>

      <section className="mt-10">
        <h2 className="text-lg font-semibold text-leaf-800">Combos</h2>
        <div className="mt-4 overflow-hidden rounded-lg border border-leaf-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-leaf-100 bg-leaf-50/50">
              <tr>
                <th className="px-4 py-3 font-medium text-soil-800">Name</th>
                <th className="px-4 py-3 font-medium text-soil-800">Price</th>
                <th className="px-4 py-3 font-medium text-soil-800">Published</th>
                <th className="px-4 py-3 font-medium text-soil-800">Homepage</th>
              </tr>
            </thead>
            <tbody>
              {allCombos.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-soil-700/60">
                    No combos yet
                  </td>
                </tr>
              ) : (
                allCombos.map((combo) => (
                  <tr
                    key={combo.id}
                    className="border-b border-leaf-50 last:border-0"
                  >
                    <td className="px-4 py-3 font-medium text-leaf-800">
                      {combo.name}
                    </td>
                    <td className="px-4 py-3 text-soil-700">
                      {formatNPR(combo.sellPrice)}
                    </td>
                    <td className="px-4 py-3 text-soil-700">
                      {combo.published ? "Yes" : "No"}
                    </td>
                    <td className="px-4 py-3 text-soil-700">
                      {combo.showOnHomepage ? "Yes" : "No"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
