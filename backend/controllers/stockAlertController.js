// "Notify me when back in stock".
import Product from "../models/Product.js";
import StockAlert from "../models/StockAlert.js";
import { env } from "../config/env.js";
import { sendMail } from "../services/mailer.js";
import { backInStockEmail } from "../services/emailTemplates.js";
import { badRequest, notFound } from "../utils/httpError.js";
import { email as cleanEmail, isObjectId, line, phone as cleanPhone } from "../utils/validate.js";

// POST /api/products/:slug/notify  { email?, phone? }
export async function requestStockAlert(req, res) {
  const slug = line(req.params.slug, 80).toLowerCase();
  const product = await Product.findBySlug(slug, { status: "active" });
  if (!product) throw notFound("This product is no longer available.");

  const email = cleanEmail(req.body?.email) || "";
  const phone = cleanPhone(req.body?.phone) || "";
  if (!email && !phone) throw badRequest("Please enter your email or a 10-digit WhatsApp number.");

  if (product.stock > 0) {
    return res.json({ message: "Good news — it's in stock right now!", inStock: true });
  }

  // Asking twice for the same product does not add a second request.
  const who = [email && { email }, phone && { phone }].filter(Boolean);
  const existing = await StockAlert.findOne({ product: product._id, notifiedAt: null, $or: who });
  if (!existing) {
    await StockAlert.create({ product: product._id, productName: product.name, slug: product.slug, email, phone });
  }

  res.status(201).json({ message: "Done! We'll let you know as soon as it's back." });
}

// Emails everyone waiting for this product (if email is set up). WhatsApp
// numbers stay waiting until the admin messages them from Stock alerts.
export async function notifyBackInStock(product) {
  if (!product || product.stock <= 0) return { emailed: 0 };
  const waiting = await StockAlert.find({ product: product._id, notifiedAt: null, email: { $ne: "" } });
  let emailed = 0;
  for (const alert of waiting) {
    const result = await sendMail({ to: alert.email, ...backInStockEmail(product, env.clientUrl) });
    if (result.ok) {
      emailed += 1;
      // A shopper who also left a number has now been told, so this request is done.
      alert.notifiedAt = new Date();
      await alert.save();
    }
  }
  return { emailed };
}

// GET /api/admin/stock-alerts — waiting requests, grouped by product
export async function listStockAlerts(req, res) {
  const alerts = await StockAlert.find({ notifiedAt: null }).sort({ createdAt: -1 }).limit(2000).lean();
  const products = await Product.find({ _id: { $in: [...new Set(alerts.map((a) => String(a.product)))] } })
    .select("name slug stock price")
    .lean();
  const byId = new Map(products.map((p) => [String(p._id), p]));

  const groups = new Map();
  for (const alert of alerts) {
    const id = String(alert.product);
    const product = byId.get(id);
    if (!groups.has(id)) {
      groups.set(id, {
        productId: id,
        name: product?.name || alert.productName,
        slug: product?.slug || alert.slug,
        stock: product?.stock ?? 0,
        price: product?.price ?? 0,
        deleted: !product,
        requests: [],
      });
    }
    groups.get(id).requests.push({
      id: String(alert._id),
      email: alert.email,
      phone: alert.phone,
      createdAt: alert.createdAt,
    });
  }

  res.set("Cache-Control", "no-store");
  res.json({ groups: [...groups.values()], total: alerts.length });
}

// POST /api/admin/stock-alerts/:productId/notify — email everyone now
export async function sendStockAlerts(req, res) {
  if (!isObjectId(req.params.productId)) throw notFound("Product not found.");
  const product = await Product.findById(req.params.productId);
  if (!product) throw notFound("Product not found.");
  if (product.stock <= 0) throw badRequest("This product is still out of stock. Add stock first.");

  const { emailed } = await notifyBackInStock(product);
  res.json({ emailed, message: emailed ? `Emailed ${emailed} shopper(s).` : "No emails were sent (check email settings)." });
}

// PATCH /api/admin/stock-alerts/request/:id  — mark one request as told (e.g. after WhatsApp)
export async function markStockAlert(req, res) {
  if (!isObjectId(req.params.id)) throw notFound("Request not found.");
  const alert = await StockAlert.findByIdAndUpdate(req.params.id, { notifiedAt: new Date() }, { new: true });
  if (!alert) throw notFound("Request not found.");
  res.json({ ok: true });
}

// DELETE /api/admin/stock-alerts/request/:id
export async function deleteStockAlert(req, res) {
  if (!isObjectId(req.params.id)) throw notFound("Request not found.");
  await StockAlert.deleteOne({ _id: req.params.id });
  res.json({ ok: true });
}
