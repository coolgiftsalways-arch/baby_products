// The shop's products, loaded from the backend (what you manage in Admin →
// Products). Extra looks from src/data/products.js (emoji, colours, ratings)
// are added by slug. If the server can't be reached, the built-in list is used.
import { useEffect, useState } from "react";
import { api, imageUrl } from "./shopApi";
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
const extrasBySlug = Object.fromEntries(builtIn.map((product) => [product.slug, product]));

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
    rating: extras.rating || 0,
    reviews: extras.reviews || "",
    description: product.description || extras.description || product.shortDescription || "",
    shortDescription: product.shortDescription || "",
    features: product.features?.length ? product.features : extras.features || [],
    specs: product.specs?.length ? product.specs : extras.specs || [],
    images: (product.images || []).map(imageUrl),
    videos: (product.videos || []).map(imageUrl),
    ageGroups: product.ageGroups?.length ? product.ageGroups : extras.ageGroups || [],
    sizeGuide: product.sizeGuide || [],
    bundleItems: product.bundleItems || [],
    isKit: Boolean(product.bundleItems?.length),
    stock: product.stock ?? 25,
    inStock: product.inStock ?? true,
    featured: Boolean(product.featured),
    createdAt: product.createdAt || "",
  };
}

const fallback = () => builtIn.map((product) => normalise(product, product));

let request = null; // one request shared by every page
let cache = null;

function load() {
  if (!request) {
    request = api("/products")
      .then(({ products }) => {
        cache = { products: products.map((p) => normalise(p, extrasBySlug[p.slug])), live: true };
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
