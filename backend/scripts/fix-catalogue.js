// One-time clean-up of the live catalogue: puts products in the right
// categories and fixes typos in product names.
//
//   npm run fix-catalogue --prefix backend            (preview only, changes nothing)
//   npm run fix-catalogue --prefix backend -- --apply (save the changes)
//
// Renamed products get a new page address that matches the new name; the old
// address keeps working (it redirects), so shared links and ads don't break.
// You can change any of this later in Admin → Products.
import mongoose from "mongoose";
import { env } from "../config/env.js";
import { connectDB } from "../config/db.js";
import { PRODUCT_CATEGORIES } from "../config/store.js";
import Product from "../models/Product.js";
import { matchSlugToName, updateKitLinks } from "../services/productSlugs.js";

const APPLY = process.argv.includes("--apply");

// Current page address → what it should be.
const FIXES = {
  "ar-dinosaur-projector-toy": { category: "Toys & Learning" },
  "interactive-led-smart-game-board": { category: "Toys & Learning" },
  "led-finger-projector-toy-set": { category: "Toys & Learning" },
  "baby-bath-floating-animal-toy-set": { category: "Bath Toys" },
  "small-duck-stair-climbing-toy": { category: "Toys & Learning" },
  "portable-baby-playpen-bedside-crib": { category: "Cribs & Playpens" },
  "baby-head-protection-backpack": { category: "Safety Gadgets" },
  "floating-duck-bath-water-toy": { category: "Bath Toys" },
  "robot-water-pipe-bath-toy-set": { category: "Bath Toys" },
  "roararium-smart-baby-monito": { category: "Baby Monitors", name: "ROARARIUM Smart Baby Monitor" },
  "interactive-dancing-carrot-plush-toy-with-pull-string-2": {
    category: "Toys & Learning",
    name: "Interactive Dancing Carrot Plush Toy with Pull String",
  },
  "foldable-baby-playpen-ball-pit-with-basketball-hoop": { category: "Cribs & Playpens" },
  "funny-green-vegetable-plush-toy-cute-leafy-character": { category: "Toys & Learning" },
  "cute-bear-baby-support-cushion-white-mustard": { category: "Safety Gadgets" },
  "elephant-baby-bath-shower-toy-with-flexible-water-pipe": { category: "Bath Toys" },
  "baby-food-squeeze-feeder-bottles-with-spoon-pack-of-5": { category: "Feeding Gadgets" },
  "kids-paw-projector-toy-animated-squirrel-floor-projection": { category: "Toys & Learning" },
  "floating-led-water-fountain-bath-toy-with-rainbow-lights": { category: "Bath Toys" },
};

for (const [slug, fix] of Object.entries(FIXES)) {
  if (fix.category && !PRODUCT_CATEGORIES.includes(fix.category)) {
    throw new Error(`Unknown category "${fix.category}" for ${slug}`);
  }
}

await connectDB(env.mongoUri);
console.log(APPLY ? "Saving changes…\n" : "Preview (nothing is saved — add --apply to save):\n");

let changed = 0;
for (const [slug, fix] of Object.entries(FIXES)) {
  const product = await Product.findBySlug(slug);
  if (!product) {
    console.log(`  – ${slug}: not found, skipped`);
    continue;
  }

  const label = product.name;
  const notes = [];
  if (fix.category && product.category !== fix.category) {
    notes.push(`category "${product.category}" → "${fix.category}"`);
    product.category = fix.category;
  }
  if (fix.name && product.name !== fix.name) {
    notes.push(`name "${product.name}" → "${fix.name}"`);
    product.name = fix.name;
  }
  if (!notes.length) {
    console.log(`  ✓ ${label}: already correct`);
    continue;
  }

  changed += 1;
  console.log(`  • ${label}: ${notes.join("; ")}`);
  if (!APPLY) continue;

  const previous = await matchSlugToName(product);
  await product.save();
  if (previous) {
    await updateKitLinks(previous, product.slug);
    console.log(`      address /product/${previous} → /product/${product.slug} (old link redirects)`);
  }
}

console.log(`\n${changed} product(s) ${APPLY ? "updated" : "would change"}.`);
await mongoose.disconnect();
