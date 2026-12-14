// Adds the starter baby products the first time the server starts on an empty
// database. Run "npm run seed" to add any that are missing later.
import Product from "../models/Product.js";
import Meta from "../models/Meta.js";

// The products shown on the home page.
// [slug, name, category, icon, price, compareAtPrice, label, shortDescription]
const raw = [
  ["wifi-baby-monitor-hd-camera", "WiFi Baby Monitor with HD Camera", "Baby Monitors", "camera", 4999, 6499, "BESTSELLER", "Watch over your baby from your phone, day and night."],
  ["bottle-warmer", "Bottle Warmer (Fast & Safe)", "Bottle Warmers", "milk", 2299, 2999, "30% OFF", "Milk at the perfect temperature in minutes."],
  ["uv-baby-bottle-sterilizer", "UV Baby Bottle Sterilizer", "Sterilizers", "spray", 3999, 4999, "NEW", "Kills germs on bottles and toys with UV light."],
  ["electric-nasal-aspirator", "Baby Nasal Aspirator (Electric)", "Nasal Aspirators", "droplet", 1999, 2499, "HOT", "Gentle, quick relief for a stuffy nose."],
  ["ergonomic-baby-carrier", "Ergonomic Baby Carrier", "Baby Carriers", "baby", 3499, 4299, "", "Comfortable support for you and your baby."],
  ["rechargeable-baby-night-lamp", "Baby Night Lamp (Rechargeable)", "Sleep Aids & Night Lights", "moon", 1299, 1799, "", "A soft glow for night feeds and peaceful sleep."],
  ["leak-proof-feeding-cup", "Baby Feeding Cup (Leak Proof)", "Feeding Gadgets", "cup", 799, 1099, "", "Spill-free sipping for little hands."],
  ["electric-steam-sterilizer", "Electric Steam Sterilizer (Multi Bottle)", "Sterilizers", "spray", 3199, 3999, "", "Steam-clean several bottles at once."],
  ["baby-safety-monitor-door-motion", "Baby Safety Monitor (Door & Motion)", "Safety Gadgets", "shield", 1499, 1999, "", "Alerts you when doors open or there is movement."],
];

// "Shop by age" groups for the starter products.
const AGES = {
  "wifi-baby-monitor-hd-camera": ["0-6m", "6-12m", "1-3y"],
  "bottle-warmer": ["0-6m", "6-12m"],
  "uv-baby-bottle-sterilizer": ["0-6m", "6-12m"],
  "electric-nasal-aspirator": ["0-6m", "6-12m", "1-3y"],
  "ergonomic-baby-carrier": ["0-6m", "6-12m", "1-3y"],
  "rechargeable-baby-night-lamp": ["0-6m", "6-12m", "1-3y"],
  "leak-proof-feeding-cup": ["6-12m", "1-3y"],
  "electric-steam-sterilizer": ["0-6m", "6-12m"],
  "baby-safety-monitor-door-motion": ["6-12m", "1-3y"],
};

export const STARTER_PRODUCTS = raw.map(
  ([slug, name, category, icon, price, compareAtPrice, label, shortDescription], i) => ({
    slug,
    name,
    price,
    compareAtPrice,
    label,
    shortDescription,
    sku: `BB-${String(i + 1).padStart(2, "0")}`,
    category,
    icon,
    description: shortDescription,
    stock: 25,
    sortOrder: i + 1,
    featured: i < 4,
    ageGroups: AGES[slug] || [],
  }),
);

export async function seedProducts() {
  let added = 0;
  for (const p of STARTER_PRODUCTS) {
    // Skip starter products you renamed (old address or SKU still known).
    const r = await Product.updateOne(
      { $or: [{ slug: p.slug }, { oldSlugs: p.slug }, { sku: p.sku }] },
      { $setOnInsert: p },
      { upsert: true },
    );
    added += r.upsertedCount;
  }
  return added;
}

export async function seedIfEmpty() {
  if (await Meta.exists({ key: "starterProductsSeeded" })) return;
  if ((await Product.countDocuments()) === 0) {
    console.log(`Added ${await seedProducts()} starter products.`);
  }
  await Meta.create({ key: "starterProductsSeeded", value: true });
}
