// Store settings you can change in Admin → Settings without touching code.
// Saved in the database (Meta "settings") and applied on top of the values
// from the environment variables, which stay as the defaults. Secrets
// (database, Razorpay, email, courier logins) are NOT here: they stay in the
// environment variables.
import Meta from "../models/Meta.js";
import { env } from "../config/env.js";
import { badRequest } from "../utils/httpError.js";

const KEY = "settings";

// Website text that has no environment variable.
env.site = {
  announcement: "",
  instagram: "",
  facebook: "",
  youtube: "",
  legalName: "",
  address: "",
  grievanceOfficer: "",
  gstin: "",
  heroBadge: "Smart • Safe • Approved",
  heroTitle: "Smart Baby Gadgets\nfor Happier & Safer\nParenting",
  heroText: "Discover innovative, safe and easy-to-use baby gadgets that make parenting simpler.",
  heroButton: "Shop Now",
};

// path: where the value lives in `env`. type: int | number | bool | text | date | code | url | phone | email
export const SETTINGS = [
  // Store & contact
  { key: "storeName", path: "store.name", type: "text", max: 60, min: 1 },
  { key: "supportEmail", path: "store.supportEmail", type: "email" },
  { key: "supportPhone", path: "store.supportPhone", type: "text", max: 30 },
  { key: "supportWhatsapp", path: "store.supportWhatsapp", type: "phone" },
  { key: "instagram", path: "site.instagram", type: "url" },
  { key: "facebook", path: "site.facebook", type: "url" },
  { key: "youtube", path: "site.youtube", type: "url" },

  // Business details the Indian e-commerce rules ask sellers to show
  { key: "legalName", path: "site.legalName", type: "text", max: 120 },
  { key: "address", path: "site.address", type: "text", max: 300 },
  { key: "grievanceOfficer", path: "site.grievanceOfficer", type: "text", max: 160 },
  { key: "gstin", path: "site.gstin", type: "code" },

  // Website text
  { key: "announcement", path: "site.announcement", type: "text", max: 160 },
  { key: "heroBadge", path: "site.heroBadge", type: "text", max: 60 },
  { key: "heroTitle", path: "site.heroTitle", type: "text", max: 120, multiline: true },
  { key: "heroText", path: "site.heroText", type: "text", max: 240 },
  { key: "heroButton", path: "site.heroButton", type: "text", max: 30, min: 1 },

  // Payments
  { key: "upiDiscountPercent", path: "store.upiDiscountPercent", type: "int", min: 0, max: 90 },
  { key: "codEnabled", path: "store.codEnabled", type: "bool" },
  { key: "codDiscountPercent", path: "store.codDiscountPercent", type: "int", min: 0, max: 90 },
  { key: "codAdvance", path: "store.codAdvance", type: "int", min: 0, max: 100000 },
  { key: "paymentWindowMinutes", path: "store.paymentWindowMinutes", type: "int", min: 16, max: 1440 },

  // Shipping & delivery
  { key: "shippingFee", path: "store.shippingFee", type: "int", min: 0, max: 100000 },
  { key: "freeShippingAbove", path: "store.freeShippingAbove", type: "int", min: 0, max: 10000000 },
  { key: "upiDeliveryMinDays", path: "store.upiDelivery.minDays", type: "int", min: 0, max: 60 },
  { key: "upiDeliveryMaxDays", path: "store.upiDelivery.maxDays", type: "int", min: 0, max: 90 },
  { key: "codDeliveryMinDays", path: "store.codDelivery.minDays", type: "int", min: 0, max: 60 },
  { key: "codDeliveryMaxDays", path: "store.codDelivery.maxDays", type: "int", min: 0, max: 90 },
  { key: "giftWrapFee", path: "store.giftWrapFee", type: "int", min: 0, max: 100000 },
  { key: "itemWeightKg", path: "shipway.itemWeightKg", type: "number", min: 0.01, max: 50 },
  { key: "boxLengthCm", path: "shipway.boxLengthCm", type: "int", min: 1, max: 200 },
  { key: "boxBreadthCm", path: "shipway.boxBreadthCm", type: "int", min: 1, max: 200 },
  { key: "boxHeightCm", path: "shipway.boxHeightCm", type: "int", min: 1, max: 200 },

  // Cart & stock
  { key: "maxQuantityPerItem", path: "store.maxQuantityPerItem", type: "int", min: 1, max: 100 },
  { key: "lowStockThreshold", path: "store.lowStockThreshold", type: "int", min: 0, max: 1000 },

  // Prepaid offer campaign
  { key: "campaignEnabled", path: "campaign.enabled", type: "bool" },
  { key: "campaignEnds", path: "campaign.endsAt", type: "date" },
  { key: "campaignBanner", path: "campaign.banner", type: "text", max: 200 },
  { key: "campaignGift", path: "campaign.gift", type: "bool" },
  { key: "campaignVoucherCode", path: "campaign.voucherCode", type: "code" },
  { key: "campaignVoucherAmount", path: "campaign.voucherAmount", type: "int", min: 0, max: 100000 },
  { key: "campaignVoucherMinOrder", path: "campaign.voucherMinOrder", type: "int", min: 0, max: 10000000 },
];

// Plain names for error messages.
const LABELS = {
  storeName: "Store name", supportEmail: "Support email", supportPhone: "Support phone",
  supportWhatsapp: "WhatsApp number", instagram: "Instagram link", facebook: "Facebook link",
  youtube: "YouTube link", legalName: "Legal business name", address: "Business address",
  grievanceOfficer: "Grievance officer", gstin: "GSTIN", heroButton: "Button text", upiDiscountPercent: "Online payment discount",
  codDiscountPercent: "COD discount", codAdvance: "COD advance", paymentWindowMinutes: "Payment time",
  shippingFee: "Shipping fee", freeShippingAbove: "Free shipping above", upiDeliveryMinDays: "Online delivery from",
  upiDeliveryMaxDays: "Online delivery up to", codDeliveryMinDays: "COD delivery from",
  codDeliveryMaxDays: "COD delivery up to", giftWrapFee: "Gift wrap fee", itemWeightKg: "Packed weight",
  boxLengthCm: "Box length", boxBreadthCm: "Box breadth", boxHeightCm: "Box height",
  maxQuantityPerItem: "Most per order", lowStockThreshold: "Low stock warning", campaignEnds: "Offer end date",
  campaignVoucherAmount: "Voucher amount", campaignVoucherMinOrder: "Voucher minimum order",
};

const get = (path) => path.split(".").reduce((value, part) => value?.[part], env);
function set(path, value) {
  const parts = path.split(".");
  const last = parts.pop();
  const target = parts.reduce((value, part) => value[part], env);
  if (target) target[last] = value;
}

// The environment-variable values, kept so "Reset" can go back to them.
const DEFAULTS = Object.fromEntries(SETTINGS.map((field) => [field.key, get(field.path)]));

export const currentSettings = () => Object.fromEntries(SETTINGS.map((field) => [field.key, get(field.path)]));
export const defaultSettings = () => ({ ...DEFAULTS });

// Turns what the admin typed into a safe value, or throws a clear message.
function clean(field, raw, label = field.key) {
  switch (field.type) {
    case "bool":
      return raw === true || raw === "true";
    case "int":
    case "number": {
      const n = Number(raw);
      if (raw === "" || raw === null || !Number.isFinite(n)) throw badRequest(`${label}: please enter a number.`);
      const value = field.type === "int" ? Math.round(n) : Math.round(n * 1000) / 1000;
      if (value < field.min || value > field.max) throw badRequest(`${label} must be between ${field.min} and ${field.max}.`);
      return value;
    }
    case "date": {
      const value = String(raw || "").trim();
      if (value && !/^\d{4}-\d{2}-\d{2}$/.test(value)) throw badRequest(`${label}: use a date like 2026-12-31.`);
      return value;
    }
    case "code":
      return String(raw || "").trim().toUpperCase().replace(/[^A-Z0-9_-]/g, "").slice(0, 40);
    case "phone": {
      const digits = String(raw || "").replace(/\D/g, "");
      if (digits && digits.length < 10) throw badRequest(`${label}: enter the number with country code, e.g. 919876543210.`);
      return digits.length === 10 ? `91${digits}` : digits.slice(0, 15);
    }
    case "email": {
      const value = String(raw || "").trim().toLowerCase();
      if (value && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) throw badRequest(`${label}: please enter a valid email.`);
      return value.slice(0, 254);
    }
    case "url": {
      const value = String(raw || "").trim();
      if (value && !/^https:\/\/[^\s"'<>]+$/i.test(value)) throw badRequest(`${label}: links must start with https://`);
      return value.slice(0, 300);
    }
    default: {
      let value = String(raw ?? "").replace(/\r/g, "");
      value = field.multiline ? value.split("\n").map((l) => l.trim()).join("\n").trim() : value.replace(/\s+/g, " ").trim();
      if (field.min && !value) throw badRequest(`${label} can't be empty.`);
      return value.slice(0, field.max || 200);
    }
  }
}

function apply(saved = {}) {
  for (const field of SETTINGS) {
    const value = Object.prototype.hasOwnProperty.call(saved, field.key) ? saved[field.key] : DEFAULTS[field.key];
    set(field.path, value);
  }
}

// Reads the saved settings and applies them (at start, then every minute so
// every server process picks up changes).
export async function loadSettings() {
  const doc = await Meta.findOne({ key: KEY }).lean();
  apply(doc?.value || {});
}

export function startSettingsRefresh() {
  const timer = setInterval(() => loadSettings().catch(() => {}), 60 * 1000);
  timer.unref?.();
  return () => clearInterval(timer);
}

// Saves changes. `changes`: { key: value } — a value of null goes back to the default.
export async function saveSettings(changes = {}) {
  const doc = await Meta.findOne({ key: KEY }).lean();
  const saved = { ...(doc?.value || {}) };

  for (const [key, raw] of Object.entries(changes)) {
    const field = SETTINGS.find((item) => item.key === key);
    if (!field) continue;
    if (raw === null) delete saved[key];
    else saved[key] = clean(field, raw, LABELS[key] || key);
  }

  // Keep min/max delivery days the right way round.
  for (const kind of ["upi", "cod"]) {
    const min = saved[`${kind}DeliveryMinDays`] ?? DEFAULTS[`${kind}DeliveryMinDays`];
    const max = saved[`${kind}DeliveryMaxDays`] ?? DEFAULTS[`${kind}DeliveryMaxDays`];
    if (min > max) throw badRequest(`${kind === "upi" ? "Online" : "COD"} delivery: the minimum days can't be more than the maximum.`);
  }

  await Meta.updateOne({ key: KEY }, { $set: { value: saved } }, { upsert: true });
  apply(saved);
  return currentSettings();
}
