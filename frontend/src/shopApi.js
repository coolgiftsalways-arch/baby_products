// Storefront helpers: talking to the backend and the shopping cart.
export const API = (import.meta.env.VITE_API_URL || "/api").replace(/\/+$/, "");

export const CART_KEY = "babyGadgeteCart";
// Same event the Navbar listens to (count, bounce and fly-to-cart animation).
export const CART_EVENT = "cart:updated";

export async function api(path, { body, method } = {}) {
  const response = await fetch(`${API}${path}`, {
    method: method || (body ? "POST" : "GET"),
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.message || "Something went wrong. Please try again.");
    error.code = data.code;
    throw error;
  }
  return data;
}

// ---------- PAYMENT CHOICE ----------
// The way to pay picked on a product page ("upi" or "cod"); checkout starts
// with it selected. Kept for this browser tab only.
const PAY_KEY = "mt_payment_choice";

export const getPreferredPayment = () => {
  try {
    const value = sessionStorage.getItem(PAY_KEY);
    return value === "upi" || value === "cod" ? value : "";
  } catch {
    return "";
  }
};

export const setPreferredPayment = (method) => {
  try {
    sessionStorage.setItem(PAY_KEY, method);
  } catch {
    // private mode etc. — checkout simply starts with the default
  }
};

// ---------- CART (saved in this browser) ----------
// Each item: { slug, name, icon, color, price, quantity }

export const getCart = () => {
  try {
    const cart = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
    // Only items the backend can recognise (older saves had no slug).
    return Array.isArray(cart) ? cart.filter((item) => item && item.slug) : [];
  } catch {
    return [];
  }
};

export const saveCart = (cart, detail = {}) => {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  window.dispatchEvent(new CustomEvent(CART_EVENT, { detail: { ...detail, cart } }));
};

export const clearCart = () => saveCart([]);

export const cartCount = (cart = getCart()) =>
  cart.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0);

// sourceElement: the clicked button; the Navbar flies the product icon from it.
export function addToCart(product, quantity = 1, sourceElement = null) {
  const cart = getCart();
  const existing = cart.find((item) => item.slug === product.slug);
  const updated = existing
    ? cart.map((item) =>
        item.slug === product.slug
          ? { ...item, quantity: Math.min(10, (Number(item.quantity) || 1) + quantity) }
          : item,
      )
    : [
        ...cart,
        {
          slug: product.slug,
          name: product.name,
          icon: product.icon || "",
          color: product.color || "",
          price: product.price,
          quantity,
        },
      ];
  saveCart(updated, { product, quantity, sourceElement });
  return updated;
}

export const setQuantity = (slug, quantity) =>
  saveCart(
    getCart()
      .map((item) => (item.slug === slug ? { ...item, quantity } : item))
      .filter((item) => item.quantity > 0),
  );

export const removeFromCart = (slug) => saveCart(getCart().filter((item) => item.slug !== slug));

// What the backend's /orders/quote and /orders/checkout expect.
export const cartToApiItems = (cart) =>
  cart.map((item, index) => ({
    key: String(index),
    slug: item.slug,
    quantity: Number(item.quantity) || 1,
  }));

// ---------- FORMATTING ----------

export function imageUrl(path) {
  if (!path) return "";
  if (/^https?:\/\//i.test(path)) return path;
  if (/^https?:\/\//i.test(API)) return `${new URL(API).origin}${path}`;
  return path;
}

export const formatPrice = (price) =>
  `₹${Number(price || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;

const shortDate = (date) =>
  new Date(date).toLocaleDateString("en-IN", { day: "numeric", month: "short" });

// "16 Dec – 18 Dec"
export function deliveryWindow({ minDays, maxDays }, from = new Date()) {
  const add = (days) => new Date(new Date(from).getTime() + days * 86400000);
  return `${shortDate(add(minDays))} – ${shortDate(add(maxDays))}`;
}
