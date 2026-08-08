import { FeedImporter } from "./FeedImporter";

export default function AdminFeedPage() {
  return (
    <div>
      <h1 className="font-display text-2xl font-semibold text-leaf-900">
        Product Feed
      </h1>
      <p className="mt-1 text-sm text-soil-700/70">
        Import products from CSV — dry run first, then commit
      </p>

      <div className="mt-6 rounded-lg border border-leaf-200 bg-white p-5">
        <FeedImporter />
      </div>
    </div>
  );
}
