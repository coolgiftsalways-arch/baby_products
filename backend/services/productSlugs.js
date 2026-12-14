// Keeps each product's page address (slug) in step with its name.
//
// When a product is renamed, its address changes to match the new name
// (e.g. /product/uv-baby-bottle-sterilizer -> /product/interactive-led-smart-game-board)
// and the old address is kept in `oldSlugs`, so links people already shared,
// saved carts and Google results redirect to the new page instead of breaking.
import Product from "../models/Product.js";
import { slugify } from "../utils/validate.js";

const taken = (slug, excludeId) =>
  Product.exists({ _id: { $ne: excludeId }, $or: [{ slug }, { oldSlugs: slug }] });

// A free address for this name: "baby-carrier", else "baby-carrier-2", ...
export async function uniqueSlug(name, excludeId) {
  const base = slugify(name);
  let slug = base;
  for (let suffix = 2; await taken(slug, excludeId); suffix += 1) {
    slug = `${base}-${suffix}`;
  }
  return slug;
}

// Does this address already belong to this name ("baby-carrier" or "baby-carrier-2")?
const matchesName = (slug, name) => {
  const base = slugify(name);
  return slug === base || new RegExp(`^${base}-\\d+$`).test(slug);
};

/**
 * Gives a (not yet saved) product the address that matches its name, keeping
 * the old one. Returns the old address when it changed, else null.
 * Call updateKitLinks(old, product.slug) after saving.
 */
export async function matchSlugToName(product) {
  if (!product.slug || matchesName(product.slug, product.name)) return null;
  const previous = product.slug;
  const next = await uniqueSlug(product.name, product._id);
  // Re-using one of its own old addresses: take it out of the old list.
  product.oldSlugs = [...new Set([...(product.oldSlugs || []).filter((slug) => slug !== next), previous])];
  product.slug = next;
  return previous;
}

// Kits list their items by address: point them at the new one.
export async function updateKitLinks(previous, next) {
  if (!previous || previous === next) return;
  await Product.updateMany(
    { "bundleItems.slug": previous },
    { $set: { "bundleItems.$[item].slug": next } },
    { arrayFilters: [{ "item.slug": previous }] },
  );
}

// Run at start-up: fixes products renamed before addresses followed names.
export async function syncProductSlugs() {
  const products = await Product.find().select("name slug oldSlugs");
  let changed = 0;
  for (const product of products) {
    const previous = await matchSlugToName(product);
    if (!previous) continue;
    await product.save();
    await updateKitLinks(previous, product.slug);
    console.log(`Product address updated: /product/${previous} -> /product/${product.slug}`);
    changed += 1;
  }
  return changed;
}
