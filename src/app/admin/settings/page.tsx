import { inArray } from "drizzle-orm";
import { getDb } from "@/db";
import { siteSettings } from "@/db/schema";
import { SettingsForm } from "./SettingsForm";

const SETTING_KEYS = [
  "owner_email",
  "low_stock_threshold",
  "youtube_url",
  "delivery_zone_label",
] as const;

export default function AdminSettingsPage() {
  const db = getDb();
  const rows = db
    .select()
    .from(siteSettings)
    .where(inArray(siteSettings.key, [...SETTING_KEYS]))
    .all();

  const map = Object.fromEntries(rows.map((r) => [r.key, r.value]));
  const initial = {
    owner_email: map.owner_email ?? "",
    low_stock_threshold: map.low_stock_threshold ?? "5",
    youtube_url: map.youtube_url ?? "",
    delivery_zone_label: map.delivery_zone_label ?? "Kathmandu Valley",
  };

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold text-leaf-900">
        Settings
      </h1>
      <p className="mt-1 text-sm text-soil-700/70">Site configuration</p>

      <div className="mt-6 rounded-lg border border-leaf-200 bg-white p-6">
        <SettingsForm initial={initial} />
      </div>
    </div>
  );
}
