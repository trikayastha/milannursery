import Link from "next/link";
import Image from "next/image";
import { getBlogPosts } from "@/lib/catalog";

export const metadata = { title: "Care journal" };

export default function BlogIndexPage() {
  const posts = getBlogPosts();
  return (
    <div className="container-page py-10 sm:py-14">
      <h1 className="section-title">Care journal</h1>
      <p className="label-muted mt-2">
        Practical plant answers — written for real valley homes.
      </p>
      <div className="mt-10 grid gap-6 md:grid-cols-2">
        {posts.map((p) => (
          <Link
            key={p.id}
            href={`/blog/${p.slug}`}
            className="overflow-hidden rounded-2xl bg-white shadow-soft"
          >
            {p.coverImageUrl && (
              <div className="relative aspect-[16/9]">
                <Image
                  src={p.coverImageUrl}
                  alt={p.coverImageAlt || p.title}
                  fill
                  className="object-cover"
                  sizes="500px"
                />
              </div>
            )}
            <div className="p-5">
              <h2 className="font-display text-2xl">{p.title}</h2>
              <p className="mt-2 text-sm text-soil-700/75">{p.excerpt}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
