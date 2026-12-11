import mongoose from "mongoose";
import { EMAIL_PATTERN, PHONE_PATTERN } from "../utils/validate.js";

// "Notify me when back in stock": one request from one shopper for one product.
const stockAlertSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true, index: true },
    productName: { type: String, required: true },
    slug: { type: String, required: true },
    // At least one of the two. Email gets an automatic message; a WhatsApp
    // number is listed in Admin → Stock alerts with a one-tap WhatsApp link.
    email: { type: String, trim: true, lowercase: true, default: "", match: [EMAIL_PATTERN, "Please enter a valid email address."] },
    phone: { type: String, trim: true, default: "", match: [PHONE_PATTERN, "Please enter a valid 10-digit mobile number."] },
    notifiedAt: Date, // when we told them it is back
  },
  { timestamps: true },
);

stockAlertSchema.index({ product: 1, notifiedAt: 1 });

export default mongoose.model("StockAlert", stockAlertSchema);
