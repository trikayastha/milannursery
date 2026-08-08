import Link from "next/link";
import { desc } from "drizzle-orm";
import { getDb } from "@/db";
import { blogPosts } from "@/db/schema";
import { BlogCreateForm, BlogPublishToggle } from "./BlogClient";

export default function AdminBlogPage() {
  const db = getDb();
  const posts = db.select().from(blogPosts).orderBy(desc(blogPosts.createdAt)).all();

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold text-leaf-900">Blog</h1>
      <p className="mt-1 text-sm text-soil-700/70">
        {posts.length} post{posts.length !== 1 ? "s" : ""}
      </p>

      <section className="mt-6 rounded-lg border border-leaf-200 bg-white p-5">
        <h2 className="font-semibold text-leaf-800">Create post</h2>
        <div className="mt-4">
          <BlogCreateForm />
        </div>
      </section>

      <section className="mt-8">
        <h2 className="font-semibold text-leaf-800">All posts</h2>
        <div className="mt-4 overflow-hidden rounded-lg border border-leaf-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-leaf-100 bg-leaf-50/50">
              <tr>
                <th className="px-4 py-3 font-medium text-soil-800">Title</th>
                <th className="px-4 py-3 font-medium text-soil-800">Published</th>
                <th className="px-4 py-3 font-medium text-soil-800">Date</th>
                <th className="px-4 py-3 font-medium text-soil-800">Actions</th>
              </tr>
            </thead>
            <tbody>
              {posts.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-soil-700/60">
                    No posts yet
                  </td>
                </tr>
              ) : (
                posts.map((post) => (
                  <tr key={post.id} className="border-b border-leaf-50 last:border-0">
                    <td className="px-4 py-3">
                      <Link
                        href={`/blog/${post.slug}`}
                        className="font-medium text-leaf-800 hover:underline"
                        target="_blank"
                      >
                        {post.title}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-soil-700">
                      {post.published ? "Yes" : "Draft"}
                    </td>
                    <td className="px-4 py-3 text-soil-700/60">
                      {new Date(post.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3">
                      <BlogPublishToggle
                        postId={post.id}
                        published={post.published}
                      />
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
