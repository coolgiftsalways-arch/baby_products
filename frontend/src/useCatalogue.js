// The shop's products, loaded from the backend (what you manage in Admin →
// Products). If the server can't be reached, the built-in list is used.
//
// Products from the server only show what you entered in the admin panel:
// nothing (ratings, features, descriptions) is borrowed from the built-in
// list, because a renamed starter product would otherwise show another
// product's details and made-up ratings.
import { useEffect, useState } from "react";
import { api, getCart, imageUrl, saveCart } from "./shopApi";
import { categories, products as builtIn } from "./data/products";

const ICON_EMOJI = {
  camera: "📹",
  milk: "🍼",
  spray: "🧴",
  droplet: "💧",
  moon: "🐰",
  baby: "👶",
  shield: "🛡️",
  cup: "🥤",
  package: "🎁",
};

const BADGE_COLORS = ["pink", "green", "orange"];
const byCategory = Object.fromEntries(categories.map((category) => [category.name, category]));

// Summaries saved before were cut at exactly 160 characters, often mid-word
// ("…a fun toy fo"). End them at a whole word with "…".
const tidySummary = (summary = "", description = "") => {
  if (summary.length < 160 || !description.startsWith(summary) || description.length === summary.length) return summary;
  return `${summary.replace(/\s+\S*$/, "").replace(/[\s,;:–-]+$/, "")}…`;
};

const percentOff = (price, oldPrice) => (oldPrice > price ? Math.round((1 - price / oldPrice) * 100) : 0);

// One shape for every page, whether the product came from the server or the built-in list.
function normalise(product, extras = {}) {
  const oldPrice = product.compareAtPrice ?? product.oldPrice ?? 0;
  const off = percentOff(product.price, oldPrice);
  const category = byCategory[product.category];
  const badge = product.label || extras.badge || "";
  return {
    ...extras,
    id: product.slug,
    slug: product.slug,
    name: product.name,
    category: product.category,
    icon: ICON_EMOJI[product.icon] || extras.icon || category?.icon || "🎁",
    color: extras.color || category?.color || "cream",
    price: product.price,
    oldPrice: off ? oldPrice : 0,
    discount: off ? `${off}% OFF` : "",
    discountPercent: off,
    badge,
    badgeColor: extras.badgeColor || BADGE_COLORS[badge.length % BADGE_COLORS.length],
    // Real ratings from approved reviews only.
    rating: product.rating ?? extras.rating ?? 0,
    reviews: product.reviewCount ?? extras.reviews ?? "",
    description: product.description || extras.description || product.shortDescription || "",
    shortDescription: tidySummary(product.shortDescription, product.description),
    features: product.features?.length ? product.features : extras.features || [],
    specs: product.specs?.length ? product.specs : extras.specs || [],
    images: (product.images || []).map(imageUrl),
    videos: (product.videos || []).map(imageUrl),
    ageGroups: product.ageGroups?.length ? product.ageGroups : extras.ageGroups || [],
    sizeGuide: product.sizeGuide || [],
    bundleItems: product.bundleItems || [],
    oldSlugs: product.oldSlugs || [],
    isKit: Boolean(product.bundleItems?.length),
    stock: product.stock ?? 25,
    inStock: product.inStock ?? true,
    featured: Boolean(product.featured),
    createdAt: product.createdAt || "",
  };
}

const fallback = () => builtIn.map((product) => normalise(product, product));

// Carts saved before a product was renamed hold its old address: update them.
function updateSavedCart(products) {
  const newSlug = new Map(products.flatMap((product) => product.oldSlugs.map((old) => [old, product.slug])));
  if (!newSlug.size) return;
  const cart = getCart();
  if (!cart.some((item) => newSlug.has(item.slug))) return;
  const merged = [];
  for (const item of cart) {
    const slug = newSlug.get(item.slug) || item.slug;
    const existing = merged.find((entry) => entry.slug === slug && entry.color === item.color);
    if (existing) existing.quantity = (Number(existing.quantity) || 0) + (Number(item.quantity) || 0);
    else merged.push({ ...item, slug });
  }
  saveCart(merged);
}

// A busy moment (or a flaky mobile connection) shouldn't send shoppers to
// "Product not found": try a few times before giving up.
async function withRetries(load, waits = [800, 2000, 4000]) {
  for (let attempt = 0; ; attempt += 1) {
    try {
      return await load();
    } catch (error) {
      if (attempt >= waits.length) throw error;
      await new Promise((resolve) => setTimeout(resolve, waits[attempt]));
    }
  }
}

let request = null; // one request shared by every page
let cache = null;

function load() {
  if (!request) {
    request = withRetries(() => api("/products"))
      .then(({ products }) => {
        cache = { products: products.map((p) => normalise(p)), live: true };
        try {
          updateSavedCart(cache.products);
        } catch {
          // never let an old cart break the shop
        }
        return cache;
      })
      .catch(() => {
        request = null; // try again on the next page
        return { products: fallback(), live: false };
      });
  }
  return request;
}

export function useCatalogue() {
  const [state, setState] = useState(() => cache || { products: [], live: false, loading: true });

  useEffect(() => {
    let active = true;
    load().then((result) => active && setState({ ...result, loading: false }));
    return () => {
      active = false;
    };
  }, []);

  return state;
}

// Old links used numbers (/product/3): find that product's slug.
export const legacySlug = (id) => builtIn.find((product) => String(product.id) === String(id))?.slug;
