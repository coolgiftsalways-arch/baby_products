// Admin → Settings
import { currentSettings, defaultSettings, saveSettings } from "../services/settings.js";
import { isRazorpayConfigured, isSmtpConfigured } from "../config/env.js";

// GET /api/admin/settings
export function getSettings(req, res) {
  res.set("Cache-Control", "no-store");
  res.json({
    values: currentSettings(),
    defaults: defaultSettings(),
    // Things only the environment variables can change, shown so you know what's connected.
    connected: { razorpay: isRazorpayConfigured(), email: isSmtpConfigured() },
  });
}

// PUT /api/admin/settings  { changes: { key: value | null } }
export async function updateSettings(req, res) {
  const changes = req.body?.changes;
  if (!changes || typeof changes !== "object") return res.status(400).json({ message: "Nothing to save." });
  const values = await saveSettings(changes);
  res.json({ values, message: "Settings saved. The shop uses them straight away." });
}
