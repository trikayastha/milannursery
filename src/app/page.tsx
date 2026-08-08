import Link from "next/link";
import Image from "next/image";
import {
  getLiveHeroBanner,
  getHomepageModules,
  getHomepageCategories,
  getProductCards,
  getHomepageCombos,
  getBranches,
  getTestimonials,
  getSetting,
  getSubscriptionPlans,
} from "@/lib/catalog";
import { formatNPR, youtubeEmbedId } from "@/lib/utils";
import { YouTubeFacade } from "@/components/store/YouTubeFacade";

export default function HomePage() {
  const modules = getHomepageModules();
  const hero = getLiveHeroBanner();
  const cats = getHomepageCategories();
  const featured = getProductCards({ limit: 8 });
  const comboList = getHomepageCombos();
  const branchList = getBranches();
  const reviews = getTestimonials();
  const plans = getSubscriptionPlans();
  const yt = youtubeEmbedId(getSetting("youtube_url"));

  return (
    <div>
      {modules.map((mod) => {
        if (mod.key === "hero") {
          return (
            <section
              key={mod.id}
              className="relative min-h-[100svh] w-full overflow-hidden"
            >
              <Image
                src={
                  hero?.desktopImageUrl ||
                  "https://images.unsplash.com/photo-1466781783364-36c955e42a7f?w=2000&q=80"
                }
                alt=""
                fill
                priority
                className="hidden object-cover animate-scale-soft md:block"
                sizes="100vw"
              />
              <Image
                src={
                  hero?.mobileImageUrl ||
                  hero?.desktopImageUrl ||
                  "https://images.unsplash.com/photo-1466781783364-36c955e42a7f?w=2000&q=80"
                }
                alt=""
                fill
                priority
                className="object-cover animate-scale-soft md:hidden"
                sizes="100vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-leaf-950/80 via-leaf-950/35 to-leaf-950/20" />
              <div className="relative z-10 flex min-h-[100svh] items-end">
                <div className="container-page w-full pb-16 pt-32 text-white animate-fade-up">
                  <h1 className="font-display text-5xl font-semibold tracking-tight sm:text-7xl">
                    {hero?.headline || "Milan Nursery"}
                  </h1>
                  <p className="mt-4 max-w-xl text-base text-white/85 sm:text-lg">
                    {hero?.subcopy ||
                      "Calm plants for modern homes — grown with care in the valley."}
                  </p>
                  <div className="mt-8 flex flex-wrap gap-3">
                    <Link href={hero?.ctaHref || "/shop"} className="btn-primary">
                      {hero?.ctaLabel || "Shop plants"}
                    </Link>
                    <Link
                      href="/landscaping"
                      className="btn-secondary border-white/30 bg-white/10 text-white hover:bg-white/20"
                    >
                      Book landscaping
                    </Link>
                  </div>
                </div>
              </div>
            </section>
          );
        }

        if (mod.key === "categories") {
          return (
            <section key={mod.id} className="container-page py-16 sm:py-20">
              <h2 className="section-title">{mod.title || "Shop by category"}</h2>
              <p className="label-muted mt-3 max-w-2xl">
                Browse what you need — indoor favorites, seasonal color, pots and soil.
              </p>
              <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
                {cats.map((c, i) => (
                  <Link
                    key={c.id}
                    href={`/shop?category=${c.slug}`}
                    className="group overflow-hidden rounded-xl bg-white shadow-soft animate-fade-up"
                    style={{ animationDelay: `${i * 60}ms` }}
                  >
                    <div className="relative aspect-[4/5]">
                      {c.imageUrl && (
                        <Image
                          src={c.imageUrl}
                          alt={c.name}
                          fill
                          className="object-cover transition duration-500 group-hover:scale-105"
                          sizes="200px"
                        />
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/55 to-transparent" />
                      <span className="absolute bottom-3 left-3 font-display text-lg text-white">
                        {c.name}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          );
        }

        if (mod.key === "featured") {
          return (
            <section key={mod.id} className="bg-white/50 py-16 sm:py-20">
              <div className="container-page">
                <h2 className="section-title">{mod.title || "Featured plants"}</h2>
                <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                  {featured.map((p) => (
                    <ProductCard key={p.id} product={p} />
                  ))}
                </div>
              </div>
            </section>
          );
        }

        if (mod.key === "combos") {
          return (
            <section key={mod.id} className="container-page py-16 sm:py-20">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <h2 className="section-title">{mod.title || "Custom combos"}</h2>
                  <p className="label-muted mt-3">
                    Thoughtfully priced sets — created in our nursery, not just banners.
                  </p>
                </div>
                <Link href="/combos" className="btn-secondary hidden sm:inline-flex">
                  View all
                </Link>
              </div>
              <div className="mt-10 grid gap-6 md:grid-cols-2">
                {comboList.map((c) => (
                  <Link
                    key={c.id}
                    href={`/combos/${c.slug}`}
                    className="group grid overflow-hidden rounded-2xl bg-white shadow-soft md:grid-cols-2"
                  >
                    <div className="relative min-h-48">
                      {c.imageUrl && (
                        <Image
                          src={c.imageUrl}
                          alt={c.name}
                          fill
                          className="object-cover transition duration-500 group-hover:scale-105"
                          sizes="400px"
                        />
                      )}
                    </div>
                    <div className="flex flex-col justify-center p-6">
                      <h3 className="font-display text-2xl text-soil-900">
                        {c.name}
                      </h3>
                      <p className="mt-2 text-sm text-soil-700/70 line-clamp-3">
                        {c.description}
                      </p>
                      <p className="mt-4 text-lg font-semibold text-leaf-800">
                        {formatNPR(c.sellPrice)}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          );
        }

        if (mod.key === "nurseries") {
          return (
            <section
              key={mod.id}
              id="nurseries"
              className="bg-leaf-950 py-16 text-white sm:py-20"
            >
              <div className="container-page">
                <h2 className="font-display text-3xl sm:text-4xl">
                  {mod.title || "Visit our nurseries"}
                </h2>
                <p className="mt-3 max-w-2xl text-leaf-100/75">
                  Three places to wander, ask questions, and take plants home.
                </p>
                <div className="mt-10 grid gap-6 lg:grid-cols-2">
                  <div className="grid gap-4 sm:grid-cols-3">
                    {branchList.map((b) => (
                      <div key={b.id} className="overflow-hidden rounded-xl bg-white/5">
                        <div className="relative aspect-[4/3]">
                          {b.imageUrl && (
                            <Image
                              src={b.imageUrl}
                              alt={b.name}
                              fill
                              className="object-cover"
                              sizes="250px"
                            />
                          )}
                        </div>
                        <div className="p-3">
                          <p className="font-medium">{b.name}</p>
                          <p className="mt-1 text-xs text-leaf-100/70">
                            {b.address}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="overflow-hidden rounded-2xl bg-black/30">
                    {yt ? (
                      <YouTubeFacade videoId={yt} title="Visit Milan Nursery" />
                    ) : (
                      <div className="flex aspect-video items-center justify-center text-sm text-leaf-100/60">
                        Video coming soon
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </section>
          );
        }

        if (mod.key === "express_interest") {
          return (
            <section key={mod.id} className="container-page py-16 sm:py-20">
              <div className="rounded-3xl bg-gradient-to-br from-leaf-100 to-cream-100 p-8 sm:p-12">
                <h2 className="section-title">
                  {mod.title || "Outside the valley?"}
                </h2>
                <p className="mt-3 max-w-xl text-soil-700/80">
                  We don’t auto-ship everywhere yet. Tell us where you are — we’ll
                  follow up when we can help.
                </p>
                <Link href="/express-interest" className="btn-primary mt-6">
                  Express interest
                </Link>
              </div>
            </section>
          );
        }

        if (mod.key === "reviews") {
          return (
            <section key={mod.id} className="bg-white/60 py-16 sm:py-20">
              <div className="container-page">
                <h2 className="section-title">{mod.title || "Loved by plant people"}</h2>
                <p className="label-muted mt-2">Selected Google Reviews</p>
                <div className="mt-10 grid gap-6 md:grid-cols-2">
                  {reviews.map((r) => (
                    <blockquote
                      key={r.id}
                      className="rounded-2xl border border-leaf-100 bg-white p-6 shadow-soft"
                    >
                      <p className="text-soil-800">&ldquo;{r.body}&rdquo;</p>
                      <footer className="mt-4 text-sm text-soil-700/70">
                        — {r.authorName} · {r.source}
                      </footer>
                    </blockquote>
                  ))}
                </div>
              </div>
            </section>
          );
        }

        if (mod.key === "landscaping") {
          return (
            <section key={mod.id} className="container-page py-16 sm:py-20">
              <div className="grid items-center gap-8 rounded-3xl bg-leaf-800 px-8 py-12 text-white md:grid-cols-2">
                <div>
                  <h2 className="font-display text-3xl sm:text-4xl">
                    {mod.title || "Landscaping"}
                  </h2>
                  <p className="mt-3 text-leaf-100/80">
                    New garden or an existing space — book a consultation or ask about
                    our monthly gardener service.
                  </p>
                  <Link
                    href="/landscaping"
                    className="btn-secondary mt-6 border-white/30 bg-white/10 text-white hover:bg-white/20"
                  >
                    Book a consultation
                  </Link>
                </div>
                <div className="relative hidden aspect-[4/3] overflow-hidden rounded-2xl md:block">
                  <Image
                    src="https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=1000&q=80"
                    alt="Garden landscape"
                    fill
                    className="object-cover"
                    sizes="500px"
                  />
                </div>
              </div>
            </section>
          );
        }

        if (mod.key === "subscriptions") {
          return (
            <section key={mod.id} className="bg-cream-100/60 py-16 sm:py-20">
              <div className="container-page">
                <h2 className="section-title">
                  {mod.title || "Seasonal subscription"}
                </h2>
                <p className="label-muted mt-3 max-w-2xl">
                  Prefer expert picks? Choose a plan and we’ll curate what’s in season.
                </p>
                <div className="mt-10 grid gap-6 md:grid-cols-2">
                  {plans.map((p) => (
                    <div
                      key={p.id}
                      className="rounded-2xl border border-leaf-100 bg-white p-6 shadow-soft"
                    >
                      <h3 className="font-display text-2xl">{p.name}</h3>
                      <p className="mt-2 text-sm text-soil-700/75">{p.description}</p>
                      <p className="mt-4 font-semibold text-leaf-800">
                        {formatNPR(p.price)} · {p.cadence}
                      </p>
                      <Link href="/subscriptions" className="btn-primary mt-5">
                        Learn more
                      </Link>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          );
        }

        return null;
      })}
    </div>
  );
}

function ProductCard({
  product,
}: {
  product: ReturnType<typeof getProductCards>[number];
}) {
  return (
    <Link
      href={`/products/${product.slug}`}
      className="group overflow-hidden rounded-2xl bg-white shadow-soft"
    >
      <div className="relative aspect-[4/5]">
        {product.imageUrl && (
          <Image
            src={product.imageUrl}
            alt={product.name}
            fill
            className="object-cover transition duration-500 group-hover:scale-105"
            sizes="300px"
          />
        )}
        {product.outOfStock && (
          <span className="absolute left-3 top-3 rounded bg-soil-900/80 px-2 py-1 text-xs font-medium text-white">
            Out of Stock
          </span>
        )}
        {product.seasonalStatus === "coming_soon" && !product.outOfStock && (
          <span className="absolute left-3 top-3 rounded bg-leaf-700/90 px-2 py-1 text-xs font-medium text-white">
            Coming soon
          </span>
        )}
      </div>
      <div className="p-4">
        <h3 className="font-display text-lg text-soil-900">{product.name}</h3>
        <p className="mt-1 text-sm font-medium text-leaf-800">
          from {formatNPR(product.fromPrice)}
        </p>
      </div>
    </Link>
  );
}
