import {
  sqliteTable,
  text,
  integer,
  real,
  index,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";
import { sql } from "drizzle-orm";

const timestamps = {
  createdAt: text("created_at")
    .notNull()
    .default(sql`(datetime('now'))`),
  updatedAt: text("updated_at")
    .notNull()
    .default(sql`(datetime('now'))`),
};

export const adminUsers = sqliteTable("admin_users", {
  id: text("id").primaryKey(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  name: text("name").notNull(),
  ...timestamps,
});

export const categories = sqliteTable("categories", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  description: text("description"),
  parentId: text("parent_id"),
  imageUrl: text("image_url"),
  sortOrder: integer("sort_order").notNull().default(0),
  published: integer("published", { mode: "boolean" }).notNull().default(true),
  showOnHomepage: integer("show_on_homepage", { mode: "boolean" })
    .notNull()
    .default(false),
  homepageSortOrder: integer("homepage_sort_order").notNull().default(0),
  ...timestamps,
});

export const products = sqliteTable(
  "products",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    slug: text("slug").notNull().unique(),
    description: text("description"),
    careLight: text("care_light"),
    careWater: text("care_water"),
    careTemperature: text("care_temperature"),
    categoryId: text("category_id").notNull(),
    tags: text("tags").notNull().default("[]"), // JSON array
    seasonalStatus: text("seasonal_status").notNull().default("in_season"), // in_season | off_season | coming_soon
    colorEnabled: integer("color_enabled", { mode: "boolean" })
      .notNull()
      .default(false),
    published: integer("published", { mode: "boolean" }).notNull().default(true),
    seoTitle: text("seo_title"),
    seoDescription: text("seo_description"),
    videoUrl: text("video_url"),
    sortOrder: integer("sort_order").notNull().default(0),
    ...timestamps,
  },
  (t) => [index("products_category_idx").on(t.categoryId)]
);

export const productVariants = sqliteTable(
  "product_variants",
  {
    id: text("id").primaryKey(),
    productId: text("product_id").notNull(),
    sku: text("sku").notNull().unique(),
    sizeLabel: text("size_label").notNull().default("Default"),
    colorLabel: text("color_label"),
    colorHex: text("color_hex"),
    price: real("price").notNull(),
    compareAtPrice: real("compare_at_price"),
    onHand: integer("on_hand").notNull().default(0),
    reserved: integer("reserved").notNull().default(0),
    published: integer("published", { mode: "boolean" }).notNull().default(true),
    ...timestamps,
  },
  (t) => [index("variants_product_idx").on(t.productId)]
);

export const productMedia = sqliteTable("product_media", {
  id: text("id").primaryKey(),
  productId: text("product_id").notNull(),
  url: text("url").notNull(),
  alt: text("alt"),
  sortOrder: integer("sort_order").notNull().default(0),
  kind: text("kind").notNull().default("image"), // image | video
});

export const relatedProductPins = sqliteTable(
  "related_product_pins",
  {
    id: text("id").primaryKey(),
    productId: text("product_id").notNull(),
    relatedProductId: text("related_product_id").notNull(),
    sortOrder: integer("sort_order").notNull().default(0),
  },
  (t) => [uniqueIndex("related_unique").on(t.productId, t.relatedProductId)]
);

export const productAddons = sqliteTable("product_addons", {
  id: text("id").primaryKey(),
  productId: text("product_id").notNull(),
  addonProductId: text("addon_product_id").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const stockAdjustments = sqliteTable("stock_adjustments", {
  id: text("id").primaryKey(),
  variantId: text("variant_id").notNull(),
  delta: integer("delta").notNull(),
  reason: text("reason").notNull(),
  actorId: text("actor_id"),
  referenceType: text("reference_type"),
  referenceId: text("reference_id"),
  createdAt: text("created_at")
    .notNull()
    .default(sql`(datetime('now'))`),
});

export const combos = sqliteTable("combos", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  description: text("description"),
  sellPrice: real("sell_price").notNull(),
  compareAtPrice: real("compare_at_price"),
  imageUrl: text("image_url"),
  published: integer("published", { mode: "boolean" }).notNull().default(false),
  showOnHomepage: integer("show_on_homepage", { mode: "boolean" })
    .notNull()
    .default(false),
  startsAt: text("starts_at"),
  endsAt: text("ends_at"),
  ...timestamps,
});

export const comboItems = sqliteTable("combo_items", {
  id: text("id").primaryKey(),
  comboId: text("combo_id").notNull(),
  variantId: text("variant_id").notNull(),
  quantity: integer("quantity").notNull().default(1),
});

export const banners = sqliteTable("banners", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  headline: text("headline").notNull(),
  subcopy: text("subcopy"),
  ctaLabel: text("cta_label"),
  ctaHref: text("cta_href"),
  desktopImageUrl: text("desktop_image_url").notNull(),
  mobileImageUrl: text("mobile_image_url"),
  placement: text("placement").notNull().default("hero"),
  status: text("status").notNull().default("draft"), // draft | scheduled | live | ended
  startsAt: text("starts_at"),
  endsAt: text("ends_at"),
  sortOrder: integer("sort_order").notNull().default(0),
  ...timestamps,
});

export const homepageModules = sqliteTable("homepage_modules", {
  id: text("id").primaryKey(),
  key: text("key").notNull().unique(),
  title: text("title"),
  enabled: integer("enabled", { mode: "boolean" }).notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  configJson: text("config_json").notNull().default("{}"),
  ...timestamps,
});

export const branches = sqliteTable("branches", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  address: text("address"),
  phone: text("phone"),
  imageUrl: text("image_url"),
  sortOrder: integer("sort_order").notNull().default(0),
  published: integer("published", { mode: "boolean" }).notNull().default(true),
});

export const siteSettings = sqliteTable("site_settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
});

export const coupons = sqliteTable("coupons", {
  id: text("id").primaryKey(),
  code: text("code").notNull().unique(),
  discountType: text("discount_type").notNull(), // percent | fixed
  discountValue: real("discount_value").notNull(),
  startsAt: text("starts_at"),
  endsAt: text("ends_at"),
  active: integer("active", { mode: "boolean" }).notNull().default(true),
  ...timestamps,
});

export const orders = sqliteTable(
  "orders",
  {
    id: text("id").primaryKey(),
    orderNumber: text("order_number").notNull().unique(),
    status: text("status").notNull().default("received"),
    customerName: text("customer_name").notNull(),
    customerPhone: text("customer_phone").notNull(),
    customerEmail: text("customer_email"),
    marketingEmail: text("marketing_email"),
    marketingConsent: integer("marketing_consent", { mode: "boolean" })
      .notNull()
      .default(false),
    deliveryAddress: text("delivery_address").notNull(),
    deliveryNotes: text("delivery_notes"),
    paymentMethod: text("payment_method").notNull().default("cod"),
    subtotal: real("subtotal").notNull(),
    discount: real("discount").notNull().default(0),
    total: real("total").notNull(),
    couponCode: text("coupon_code"),
    idempotencyKey: text("idempotency_key").unique(),
    ...timestamps,
  },
  (t) => [index("orders_status_idx").on(t.status)]
);

export const orderLines = sqliteTable("order_lines", {
  id: text("id").primaryKey(),
  orderId: text("order_id").notNull(),
  lineType: text("line_type").notNull().default("variant"), // variant | combo
  variantId: text("variant_id"),
  comboId: text("combo_id"),
  title: text("title").notNull(),
  sku: text("sku"),
  quantity: integer("quantity").notNull(),
  unitPrice: real("unit_price").notNull(),
  lineTotal: real("line_total").notNull(),
  fulfillmentJson: text("fulfillment_json"), // combo components snapshot
});

export const orderStatusEvents = sqliteTable("order_status_events", {
  id: text("id").primaryKey(),
  orderId: text("order_id").notNull(),
  fromStatus: text("from_status"),
  toStatus: text("to_status").notNull(),
  actorId: text("actor_id"),
  note: text("note"),
  createdAt: text("created_at")
    .notNull()
    .default(sql`(datetime('now'))`),
});

export const leads = sqliteTable("leads", {
  id: text("id").primaryKey(),
  type: text("type").notNull(), // out_of_valley | landscaping_consultation | monthly_gardener | subscription | availability
  status: text("status").notNull().default("new"), // new | contacted | closed
  name: text("name").notNull(),
  phone: text("phone"),
  email: text("email"),
  payloadJson: text("payload_json").notNull().default("{}"),
  ...timestamps,
});

export const testimonials = sqliteTable("testimonials", {
  id: text("id").primaryKey(),
  authorName: text("author_name").notNull(),
  body: text("body").notNull(),
  rating: integer("rating").notNull().default(5),
  source: text("source").notNull().default("Google"),
  published: integer("published", { mode: "boolean" }).notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const blogPosts = sqliteTable("blog_posts", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  slug: text("slug").notNull().unique(),
  body: text("body").notNull(),
  excerpt: text("excerpt"),
  coverImageUrl: text("cover_image_url"),
  coverImageAlt: text("cover_image_alt"),
  author: text("author").notNull().default("Milan Nursery"),
  tags: text("tags").notNull().default("[]"),
  seoTitle: text("seo_title"),
  seoDescription: text("seo_description"),
  published: integer("published", { mode: "boolean" }).notNull().default(false),
  publishedAt: text("published_at"),
  ...timestamps,
});

export const subscriptionPlans = sqliteTable("subscription_plans", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  description: text("description"),
  inclusionsJson: text("inclusions_json").notNull().default("[]"),
  cadence: text("cadence").notNull().default("seasonal"),
  price: real("price").notNull(),
  imageUrl: text("image_url"),
  published: integer("published", { mode: "boolean" }).notNull().default(false),
  ...timestamps,
});

export const emailOutbox = sqliteTable("email_outbox", {
  id: text("id").primaryKey(),
  toAddress: text("to_address").notNull(),
  subject: text("subject").notNull(),
  body: text("body").notNull(),
  status: text("status").notNull().default("queued"),
  metaJson: text("meta_json").notNull().default("{}"),
  createdAt: text("created_at")
    .notNull()
    .default(sql`(datetime('now'))`),
});

export const productImportJobs = sqliteTable("product_import_jobs", {
  id: text("id").primaryKey(),
  status: text("status").notNull().default("pending"),
  dryRun: integer("dry_run", { mode: "boolean" }).notNull().default(true),
  createdCount: integer("created_count").notNull().default(0),
  updatedCount: integer("updated_count").notNull().default(0),
  failedCount: integer("failed_count").notNull().default(0),
  reportJson: text("report_json").notNull().default("{}"),
  actorId: text("actor_id"),
  createdAt: text("created_at")
    .notNull()
    .default(sql`(datetime('now'))`),
});

export const schema = {
  adminUsers,
  categories,
  products,
  productVariants,
  productMedia,
  relatedProductPins,
  productAddons,
  stockAdjustments,
  combos,
  comboItems,
  banners,
  homepageModules,
  branches,
  siteSettings,
  coupons,
  orders,
  orderLines,
  orderStatusEvents,
  leads,
  testimonials,
  blogPosts,
  subscriptionPlans,
  emailOutbox,
  productImportJobs,
};
