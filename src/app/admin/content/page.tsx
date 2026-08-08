import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { homepageModules, branches, siteSettings } from "@/db/schema";
import {
  ModulesEditor,
  BranchForm,
  YoutubeSetting,
} from "./ContentEditors";

export default function AdminContentPage() {
  const db = getDb();
  const modules = db
    .select()
    .from(homepageModules)
    .orderBy(homepageModules.sortOrder)
    .all();
  const allBranches = db.select().from(branches).all();
  const youtubeSetting = db
    .select()
    .from(siteSettings)
    .where(eq(siteSettings.key, "youtube_url"))
    .get();

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold text-leaf-900">
        Content
      </h1>
      <p className="mt-1 text-sm text-soil-700/70">
        Homepage modules, branches, and YouTube
      </p>

      <section className="mt-8 rounded-lg border border-leaf-200 bg-white p-5">
        <h2 className="font-semibold text-leaf-800">Homepage modules</h2>
        <p className="mt-1 text-sm text-soil-700/60">
          Toggle visibility and reorder sections
        </p>
        <div className="mt-4">
          <ModulesEditor modules={modules} />
        </div>
      </section>

      <section className="mt-8 rounded-lg border border-leaf-200 bg-white p-5">
        <h2 className="font-semibold text-leaf-800">YouTube URL</h2>
        <p className="mt-1 text-sm text-soil-700/60">
          Featured video on the homepage
        </p>
        <div className="mt-3">
          <YoutubeSetting initialUrl={youtubeSetting?.value ?? ""} />
        </div>
      </section>

      <section className="mt-8 rounded-lg border border-leaf-200 bg-white p-5">
        <h2 className="font-semibold text-leaf-800">Branches</h2>
        <BranchForm />
        <ul className="mt-4 space-y-2">
          {allBranches.length === 0 ? (
            <li className="text-sm text-soil-700/60">No branches yet</li>
          ) : (
            allBranches.map((b) => (
              <li
                key={b.id}
                className="rounded-md border border-leaf-100 px-3 py-2 text-sm"
              >
                <span className="font-medium text-soil-800">{b.name}</span>
                {b.address && (
                  <span className="text-soil-700/70"> — {b.address}</span>
                )}
                {b.phone && (
                  <span className="text-soil-700/70"> · {b.phone}</span>
                )}
                {!b.published && (
                  <span className="ml-2 text-xs text-soil-700/50">
                    (hidden)
                  </span>
                )}
              </li>
            ))
          )}
        </ul>
      </section>
    </div>
  );
}
