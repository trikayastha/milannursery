import { v4 as uuid } from "uuid";
import bcrypt from "bcryptjs";
import { getDb, resetDbSingleton } from "@/db";
import { migrateDb } from "@/db/migrate";
import {
  adminUsers,
  categories,
  products,
  productVariants,
  productMedia,
  productAddons,
  relatedProductPins,
  combos,
  comboItems,
  banners,
  homepageModules,
  branches,
  siteSettings,
  coupons,
  testimonials,
  blogPosts,
  subscriptionPlans,
} from "@/db/schema";

async function seed() {
  resetDbSingleton();
  const db = getDb();
  migrateDb(db);

  const existingAdmin = db.select().from(adminUsers).all();
  if (existingAdmin.length > 0) {
    console.log("Database already seeded — skipping");
    return;
  }

  const adminId = uuid();
  db.insert(adminUsers)
    .values({
      id: adminId,
      email: "admin@milannursery.com",
      name: "Milan Admin",
      passwordHash: await bcrypt.hash("admin12345", 10),
    })
    .run();

  const catDefs = [
    { name: "Indoor", slug: "indoor", home: true, order: 1, image: "https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=900&q=80" },
    { name: "Outdoor", slug: "outdoor", home: true, order: 2, image: "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=900&q=80" },
    { name: "Seasonal", slug: "seasonal", home: true, order: 3, image: "https://images.unsplash.com/photo-1466781783364-36c955e42a7f?w=900&q=80" },
    { name: "Accessories", slug: "accessories", home: true, order: 4, image: "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=900&q=80" },
    { name: "Pots", slug: "pots", home: false, order: 5, image: "https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=900&q=80" },
    { name: "Soil", slug: "soil", home: false, order: 6, image: "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=900&q=80" },
    { name: "Fertilizer", slug: "fertilizer", home: false, order: 7, image: "https://images.unsplash.com/photo-1501004318641-b39e6451bec6?w=900&q=80" },
    { name: "Office", slug: "office", home: false, order: 8, image: "https://images.unsplash.com/photo-1509423350716-97f9360b4e09?w=900&q=80" },
    { name: "Fruits", slug: "fruits", home: false, order: 9, image: "https://images.unsplash.com/photo-1464226184884-fa280b87c399?w=900&q=80" },
  ];

  const catIds: Record<string, string> = {};
  for (const c of catDefs) {
    const id = uuid();
    catIds[c.slug] = id;
    db.insert(categories)
      .values({
        id,
        name: c.name,
        slug: c.slug,
        description: `${c.name} for Milan Nursery`,
        published: true,
        showOnHomepage: c.home,
        homepageSortOrder: c.order,
        sortOrder: c.order,
        imageUrl: c.image,
      })
      .run();
  }

  type P = {
    name: string;
    slug: string;
    category: string;
    tags: string[];
    price: number;
    stock: number;
    size?: string;
    color?: string;
    colorHex?: string;
    colorEnabled?: boolean;
    seasonal?: string;
    care?: { light?: string; water?: string; temp?: string };
    desc: string;
    image?: string;
  };

  const plantDefs: P[] = [
    {
      name: "Monstera Deliciosa",
      slug: "monstera-deliciosa",
      category: "indoor",
      tags: ["indoor", "popular", "air-purifying"],
      price: 2500,
      stock: 12,
      size: "Medium",
      desc: "A statement indoor plant with iconic split leaves. Easy to love.",
      care: { light: "Bright indirect", water: "When top soil is dry", temp: "18–30°C" },
      image: "https://images.unsplash.com/photo-1614594975525-e45190c55d0b?w=1200&q=80",
    },
    {
      name: "Snake Plant",
      slug: "snake-plant",
      category: "indoor",
      tags: ["indoor", "low-light", "office"],
      price: 1200,
      stock: 20,
      size: "Small",
      desc: "Hardy and calming. Perfect for beginners and low-light corners.",
      care: { light: "Low to bright", water: "Sparingly", temp: "15–30°C" },
      image: "https://images.unsplash.com/photo-1509423350716-97f9360b4e09?w=1200&q=80",
    },
    {
      name: "Peace Lily",
      slug: "peace-lily",
      category: "indoor",
      tags: ["indoor", "flowering"],
      price: 1500,
      stock: 8,
      size: "Medium",
      desc: "Elegant white blooms and glossy leaves for a soft indoor look.",
      care: { light: "Medium indirect", water: "Keep lightly moist", temp: "18–28°C" },
      image: "https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=1200&q=80",
    },
    {
      name: "Jade Plant",
      slug: "jade-plant",
      category: "outdoor",
      tags: ["outdoor", "succulent"],
      price: 900,
      stock: 15,
      size: "Small",
      desc: "Compact succulent that thrives with sunlight and little fuss.",
      care: { light: "Full sun", water: "Infrequent", temp: "10–32°C" },
      image: "https://images.unsplash.com/photo-1509423350716-97f9360b4e09?w=1200&q=80",
    },
    {
      name: "Seasonal Marigold Mix",
      slug: "seasonal-marigold",
      category: "seasonal",
      tags: ["seasonal", "flowering", "outdoor"],
      price: 350,
      stock: 40,
      size: "Seedling tray",
      seasonal: "in_season",
      desc: "Bright seasonal color for borders and pots.",
      care: { light: "Full sun", water: "Regular", temp: "15–30°C" },
      image: "https://images.unsplash.com/photo-1466781783364-36c955e42a7f?w=1200&q=80",
    },
    {
      name: "Coming Soon — Winter Bloom Set",
      slug: "winter-bloom-set",
      category: "seasonal",
      tags: ["seasonal", "coming-soon"],
      price: 1800,
      stock: 0,
      size: "Set",
      seasonal: "coming_soon",
      desc: "Expert-selected winter blooms. Notify me when available.",
      care: { light: "Bright", water: "Moderate", temp: "Cool season" },
      image: "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=1200&q=80",
    },
    {
      name: "Terracotta Pot",
      slug: "terracotta-pot",
      category: "accessories",
      tags: ["pots", "accessory", "accessories"],
      price: 650,
      stock: 30,
      size: "8 inch",
      color: "Terracotta",
      colorHex: "#C66A3D",
      colorEnabled: true,
      desc: "Breathable classic pot for healthy roots.",
      image: "https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=1200&q=80",
    },
    {
      name: "Ceramic Pot",
      slug: "ceramic-pot",
      category: "accessories",
      tags: ["pots", "accessory", "accessories"],
      price: 1100,
      stock: 18,
      size: "8 inch",
      color: "White",
      colorHex: "#F5F5F2",
      colorEnabled: true,
      desc: "Clean ceramic finish for modern interiors.",
      image: "https://images.unsplash.com/photo-1459411552884-841db9b3cc2a?w=1200&q=80",
    },
    {
      name: "Potting Soil Mix",
      slug: "potting-soil",
      category: "accessories",
      tags: ["soil", "accessory", "accessories"],
      price: 450,
      stock: 50,
      size: "5 kg",
      desc: "Balanced mix for container plants.",
      image: "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=1200&q=80",
    },
    {
      name: "Organic Fertilizer",
      slug: "organic-fertilizer",
      category: "accessories",
      tags: ["fertilizer", "accessory", "accessories"],
      price: 550,
      stock: 35,
      size: "1 kg",
      desc: "Gentle nutrition for leafy growth.",
      image: "https://images.unsplash.com/photo-1501004318641-b39e6451bec6?w=1200&q=80",
    },
    {
      name: "ZZ Plant",
      slug: "zz-plant",
      category: "office",
      tags: ["indoor", "office", "low-light"],
      price: 1800,
      stock: 10,
      size: "Medium",
      desc: "Nearly unkillable office companion with glossy foliage.",
      care: { light: "Low to bright", water: "Rarely", temp: "18–30°C" },
      image: "https://images.unsplash.com/photo-1459411552884-841db9b3cc2a?w=1200&q=80",
    },
    {
      name: "Lemon Sapling",
      slug: "lemon-sapling",
      category: "fruits",
      tags: ["fruits", "outdoor"],
      price: 2200,
      stock: 6,
      size: "Sapling",
      desc: "Start your own citrus corner with a healthy lemon plant.",
      care: { light: "Full sun", water: "Regular", temp: "15–35°C" },
      image: "https://images.unsplash.com/photo-1464226184884-fa280b87c399?w=1200&q=80",
    },
  ];

  const productIds: Record<string, string> = {};
  const variantIds: Record<string, string> = {};

  const images = [
    "https://images.unsplash.com/photo-1466781783364-36c955e42a7f?w=1200&q=80",
    "https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=1200&q=80",
    "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=1200&q=80",
    "https://images.unsplash.com/photo-1501004318641-b39e6451bec6?w=1200&q=80",
    "https://images.unsplash.com/photo-1509423350716-97f9360b4e09?w=1200&q=80",
  ];

  plantDefs.forEach((p, idx) => {
    const id = uuid();
    productIds[p.slug] = id;
    db.insert(products)
      .values({
        id,
        name: p.name,
        slug: p.slug,
        description: p.desc,
        careLight: p.care?.light ?? null,
        careWater: p.care?.water ?? null,
        careTemperature: p.care?.temp ?? null,
        categoryId: catIds[p.category],
        tags: JSON.stringify(p.tags),
        seasonalStatus: p.seasonal ?? "in_season",
        colorEnabled: Boolean(p.colorEnabled),
        published: true,
        seoTitle: `${p.name} | Milan Nursery`,
        seoDescription: p.desc,
        sortOrder: idx,
      })
      .run();

    const vid = uuid();
    variantIds[p.slug] = vid;
    db.insert(productVariants)
      .values({
        id: vid,
        productId: id,
        sku: `MN-${p.slug.toUpperCase().replace(/-/g, "").slice(0, 12)}`,
        sizeLabel: p.size ?? "Default",
        colorLabel: p.color ?? null,
        colorHex: p.colorHex ?? null,
        price: p.price,
        onHand: p.stock,
        reserved: 0,
        published: true,
      })
      .run();

    if (p.slug === "terracotta-pot") {
      for (const extra of [
        { sku: "MN-TERRACOTTA-CLAY", color: "Clay Red", hex: "#A84B3A", price: 700, stock: 14 },
        { sku: "MN-TERRACOTTA-SAGE", color: "Sage", hex: "#9CAF88", price: 720, stock: 10 },
      ]) {
        db.insert(productVariants)
          .values({
            id: uuid(),
            productId: id,
            sku: extra.sku,
            sizeLabel: "8 inch",
            colorLabel: extra.color,
            colorHex: extra.hex,
            price: extra.price,
            onHand: extra.stock,
            reserved: 0,
            published: true,
          })
          .run();
      }
    }

    if (p.slug === "ceramic-pot") {
      for (const extra of [
        { sku: "MN-CERAMIC-CHAR", color: "Charcoal", hex: "#36454F", price: 1200, stock: 9 },
        { sku: "MN-CERAMIC-CREAM", color: "Cream", hex: "#F0E6D2", price: 1150, stock: 11 },
      ]) {
        db.insert(productVariants)
          .values({
            id: uuid(),
            productId: id,
            sku: extra.sku,
            sizeLabel: "8 inch",
            colorLabel: extra.color,
            colorHex: extra.hex,
            price: extra.price,
            onHand: extra.stock,
            reserved: 0,
            published: true,
          })
          .run();
      }
    }

    // Size variants for soil/fertilizer
    if (p.slug === "potting-soil") {
      db.insert(productVariants)
        .values({
          id: uuid(),
          productId: id,
          sku: "MN-SOIL-1KG",
          sizeLabel: "1 kg",
          price: 150,
          onHand: 40,
          reserved: 0,
          published: true,
        })
        .run();
    }
    if (p.slug === "organic-fertilizer") {
      db.insert(productVariants)
        .values({
          id: uuid(),
          productId: id,
          sku: "MN-FERT-5KG",
          sizeLabel: "5 kg",
          price: 1800,
          onHand: 12,
          reserved: 0,
          published: true,
        })
        .run();
    }

    db.insert(productMedia)
      .values({
        id: uuid(),
        productId: id,
        url: p.image || images[idx % images.length],
        alt: p.name,
        sortOrder: 0,
        kind: "image",
      })
      .run();
  });

  // Add-ons: plants → soil/fertilizer/pots
  for (const plant of ["monstera-deliciosa", "snake-plant", "peace-lily", "zz-plant"]) {
    for (const addon of ["potting-soil", "organic-fertilizer", "terracotta-pot"]) {
      db.insert(productAddons)
        .values({
          id: uuid(),
          productId: productIds[plant],
          addonProductId: productIds[addon],
          sortOrder: 0,
        })
        .run();
    }
  }

  // Pin related products for Monstera
  db.insert(relatedProductPins)
    .values([
      {
        id: uuid(),
        productId: productIds["monstera-deliciosa"],
        relatedProductId: productIds["peace-lily"],
        sortOrder: 0,
      },
      {
        id: uuid(),
        productId: productIds["monstera-deliciosa"],
        relatedProductId: productIds["snake-plant"],
        sortOrder: 1,
      },
    ])
    .run();

  // Valentine combo
  const comboId = uuid();
  db.insert(combos)
    .values({
      id: comboId,
      name: "Valentine’s Day Combo",
      slug: "valentines-day-combo",
      description: "A thoughtful mix of a flowering favorite, soil, and a ceramic pot.",
      sellPrice: 3200,
      compareAtPrice: 3700,
      imageUrl: images[2],
      published: true,
      showOnHomepage: true,
    })
    .run();
  db.insert(comboItems)
    .values([
      {
        id: uuid(),
        comboId,
        variantId: variantIds["peace-lily"],
        quantity: 1,
      },
      {
        id: uuid(),
        comboId,
        variantId: variantIds["ceramic-pot"],
        quantity: 1,
      },
      {
        id: uuid(),
        comboId,
        variantId: variantIds["potting-soil"],
        quantity: 1,
      },
    ])
    .run();

  db.insert(banners)
    .values({
      id: uuid(),
      name: "Launch Hero",
      headline: "Milan Nursery",
      subcopy: "Calm plants for modern homes — grown with care in the valley.",
      ctaLabel: "Shop plants",
      ctaHref: "/shop",
      desktopImageUrl:
        "https://images.unsplash.com/photo-1466781783364-36c955e42a7f?w=2000&q=80",
      mobileImageUrl:
        "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=1200&q=80",
      placement: "hero",
      status: "live",
      sortOrder: 0,
    })
    .run();

  db.insert(banners)
    .values({
      id: uuid(),
      name: "Accessories promo",
      headline: "Pots, soil & care",
      subcopy: "Everything your plant needs — curated accessories.",
      ctaLabel: "Shop accessories",
      ctaHref: "/shop?category=accessories",
      desktopImageUrl:
        "https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=1600&q=80",
      mobileImageUrl:
        "https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=900&q=80",
      placement: "promo",
      status: "live",
      sortOrder: 1,
    })
    .run();

  const modules = [
    { key: "hero", title: "Hero", order: 0 },
    { key: "categories", title: "Shop by category", order: 1 },
    { key: "featured", title: "Featured plants", order: 2 },
    { key: "combos", title: "Custom combos", order: 3 },
    { key: "nurseries", title: "Visit our nurseries", order: 4 },
    { key: "express_interest", title: "Outside the valley?", order: 5 },
    { key: "reviews", title: "Loved by plant people", order: 6 },
    { key: "landscaping", title: "Landscaping", order: 7 },
    { key: "subscriptions", title: "Seasonal subscription", order: 8 },
  ];
  for (const m of modules) {
    db.insert(homepageModules)
      .values({
        id: uuid(),
        key: m.key,
        title: m.title,
        enabled: true,
        sortOrder: m.order,
        configJson: "{}",
      })
      .run();
  }

  db.insert(branches)
    .values([
      {
        id: uuid(),
        name: "Milan Nursery — Branch 1",
        address: "Kathmandu Valley",
        phone: "9800000001",
        imageUrl: images[0],
        sortOrder: 1,
        published: true,
      },
      {
        id: uuid(),
        name: "Milan Nursery — Branch 2",
        address: "Kathmandu Valley",
        phone: "9800000002",
        imageUrl: images[1],
        sortOrder: 2,
        published: true,
      },
      {
        id: uuid(),
        name: "Milan Nursery — Branch 3",
        address: "Kathmandu Valley",
        phone: "9800000003",
        imageUrl: images[3],
        sortOrder: 3,
        published: true,
      },
    ])
    .run();

  db.insert(siteSettings)
    .values([
      { key: "owner_email", value: "owner@milannursery.com" },
      { key: "low_stock_threshold", value: "5" },
      {
        key: "youtube_url",
        // BBC Earth / plant-adjacent public video; replace with Milan Nursery channel URL in Settings
        value: "https://www.youtube.com/watch?v=iWHjW-XHJmE",
      },
      { key: "delivery_zone_label", value: "Kathmandu Valley" },
      {
        key: "store_name",
        value: "Milan Nursery",
      },
    ])
    .run();

  db.insert(coupons)
    .values({
      id: uuid(),
      code: "WELCOME10",
      discountType: "percent",
      discountValue: 10,
      active: true,
    })
    .run();

  db.insert(testimonials)
    .values([
      {
        id: uuid(),
        authorName: "Sita R.",
        body: "Healthy plants and gentle guidance — ordering felt easy on my phone.",
        rating: 5,
        source: "Google",
        published: true,
        sortOrder: 0,
      },
      {
        id: uuid(),
        authorName: "Anjana K.",
        body: "The team helped me pick the right size. Delivery was smooth.",
        rating: 5,
        source: "Google",
        published: true,
        sortOrder: 1,
      },
    ])
    .run();

  db.insert(blogPosts)
    .values({
      id: uuid(),
      title: "How often should I water indoor plants in Kathmandu?",
      slug: "how-often-water-indoor-plants-kathmandu",
      excerpt:
        "A simple watering rhythm for valley homes — without drowning your plants.",
      body: `## Quick answer\n\nMost indoor plants in Kathmandu prefer watering when the top 2–3 cm of soil feels dry — often every 5–10 days depending on light and pot size.\n\n## Why it matters\n\nOverwatering is the most common reason plants struggle indoors. Check soil with your finger before you water.\n\n## Practical tips\n\n- Use pots with drainage\n- Water thoroughly, then empty saucers\n- Reduce frequency in cooler months`,
      coverImageUrl: images[4],
      coverImageAlt: "Watering an indoor plant",
      author: "Milan Nursery",
      tags: JSON.stringify(["care", "indoor", "watering"]),
      seoTitle: "How often to water indoor plants in Kathmandu | Milan Nursery",
      seoDescription:
        "Clear watering guidance for indoor plants in Kathmandu Valley homes.",
      published: true,
      publishedAt: new Date().toISOString(),
    })
    .run();

  db.insert(subscriptionPlans)
    .values([
      {
        id: uuid(),
        name: "Seasonal Expert Pick",
        slug: "seasonal-expert-pick",
        description:
          "Let our experts choose what’s in season — you enjoy fresh plants without the guesswork.",
        inclusionsJson: JSON.stringify([
          "Expert seasonal selection",
          "Delivery within valley",
          "Care card included",
        ]),
        cadence: "Each season",
        price: 4500,
        imageUrl: images[2],
        published: true,
      },
      {
        id: uuid(),
        name: "Flower Enthusiast Box",
        slug: "flower-enthusiast-box",
        description: "Curated flowering plants for people who love color.",
        inclusionsJson: JSON.stringify([
          "Flowering focus",
          "Potting guidance",
          "Seasonal surprise",
        ]),
        cadence: "Seasonal",
        price: 5500,
        imageUrl: images[1],
        published: true,
      },
    ])
    .run();

  console.log("Seed complete");
  console.log("Admin login: admin@milannursery.com / admin12345");
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
