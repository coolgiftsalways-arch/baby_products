import { useEffect, useMemo, useState } from "react";
import { Save, RotateCcw, CheckCircle2, XCircle } from "lucide-react";
import { adminFetch, money } from "./api";
import "../Admincss/AdminProducts.css";
import "../Admincss/AdminSettings.css";

// Everything on this page is saved in the database and used by the shop
// straight away. Passwords and API keys stay in Hostinger → Environment variables.
const SECTIONS = [
  {
    title: "Store & contact",
    note: "Shown in the footer, the WhatsApp button, order emails and payment pages.",
    fields: [
      { key: "storeName", label: "Store name", type: "text" },
      { key: "supportEmail", label: "Support email", type: "email", placeholder: "hello@mummastoddler.in" },
      { key: "supportPhone", label: "Support phone (as shown)", type: "text", placeholder: "+91 98765 43210" },
      { key: "supportWhatsapp", label: "WhatsApp number (with 91)", type: "text", placeholder: "919876543210" },
      { key: "instagram", label: "Instagram link", type: "text", placeholder: "https://www.instagram.com/yourpage" },
      { key: "facebook", label: "Facebook link", type: "text", placeholder: "https://www.facebook.com/yourpage" },
      { key: "youtube", label: "YouTube link", type: "text", placeholder: "https://www.youtube.com/@yourchannel" },
    ],
  },
  {
    title: "Business details",
    note: "Indian e-commerce rules ask online sellers to show these. They appear in the footer, the Contact page and the policies — and they make shoppers (and Razorpay) trust the store.",
    fields: [
      { key: "legalName", label: "Legal business name", type: "text", placeholder: "e.g. Priya Sharma (Proprietor), Mumma's Toddler", wide: true },
      { key: "address", label: "Registered business address", type: "textarea", placeholder: "Shop/flat, street, city, state, PIN", wide: true },
      { key: "grievanceOfficer", label: "Grievance officer (name, and phone or email)", type: "text", placeholder: "Priya Sharma, support@mummastoddler.in", wide: true },
      { key: "gstin", label: "GSTIN (if registered)", type: "text", placeholder: "27ABCDE1234F1Z5" },
    ],
  },
  {
    title: "Website text",
    note: "The strip at the very top of every page and the big banner on the home page.",
    fields: [
      {
        key: "announcement",
        label: "Announcement bar (empty = hidden)",
        type: "text",
        placeholder: "🚚 Free delivery on all prepaid orders this week!",
        wide: true,
      },
      { key: "heroBadge", label: "Home banner — small badge (use • between words)", type: "text", wide: true },
      { key: "heroTitle", label: "Home banner — heading (one line per row)", type: "textarea", wide: true },
      { key: "heroText", label: "Home banner — text under the heading", type: "textarea", wide: true },
      { key: "heroButton", label: "Home banner — button text", type: "text" },
    ],
  },
  {
    title: "Payments",
    note: "Discounts are taken off the order total at checkout.",
    fields: [
      { key: "upiDiscountPercent", label: "Online payment (UPI) discount %", type: "number", suffix: "%" },
      { key: "codEnabled", label: "Offer Cash on Delivery", type: "bool" },
      { key: "codDiscountPercent", label: "Cash on Delivery discount %", type: "number", suffix: "%" },
      { key: "codAdvance", label: "COD advance paid online (₹, 0 = none)", type: "number", suffix: "₹" },
      { key: "paymentWindowMinutes", label: "Minutes to finish an online payment", type: "number", suffix: "min" },
    ],
  },
  {
    title: "Shipping & delivery",
    note: "Delivery days are shown to customers at checkout and in emails.",
    fields: [
      { key: "shippingFee", label: "Shipping fee (₹, 0 = free)", type: "number", suffix: "₹" },
      { key: "freeShippingAbove", label: "Free shipping above (₹, 0 = never)", type: "number", suffix: "₹" },
      { key: "upiDeliveryMinDays", label: "Online orders — delivery from (days)", type: "number" },
      { key: "upiDeliveryMaxDays", label: "Online orders — delivery up to (days)", type: "number" },
      { key: "codDeliveryMinDays", label: "COD orders — delivery from (days)", type: "number" },
      { key: "codDeliveryMaxDays", label: "COD orders — delivery up to (days)", type: "number" },
      { key: "giftWrapFee", label: "Gift wrap fee (₹, 0 = free)", type: "number", suffix: "₹" },
    ],
  },
  {
    title: "Default parcel (for courier bookings)",
    note: "Used when a product has no packed weight or box size of its own (set those in Products).",
    fields: [
      { key: "itemWeightKg", label: "Packed weight per item (kg)", type: "number", step: "0.01", suffix: "kg" },
      { key: "boxLengthCm", label: "Box length (cm)", type: "number", suffix: "cm" },
      { key: "boxBreadthCm", label: "Box breadth (cm)", type: "number", suffix: "cm" },
      { key: "boxHeightCm", label: "Box height (cm)", type: "number", suffix: "cm" },
    ],
  },
  {
    title: "Cart & stock",
    fields: [
      { key: "maxQuantityPerItem", label: "Most of one product per order", type: "number" },
      { key: "lowStockThreshold", label: "Warn me when stock is at or below", type: "number" },
    ],
  },
  {
    title: "Prepaid offer campaign",
    note: "Extra perks for online (UPI) orders, shown at checkout and in the announcement bar while it runs.",
    fields: [
      { key: "campaignEnabled", label: "Run the prepaid offer", type: "bool" },
      { key: "campaignEnds", label: "Ends after (empty = no end date)", type: "date" },
      {
        key: "campaignBanner",
        label: "Banner text (empty = written for you)",
        type: "text",
        wide: true,
        placeholder: "FLAT 30% OFF + FREE SURPRISE GIFT — ON ALL PREPAID ORDERS",
      },
      { key: "campaignGift", label: "Free surprise gift in every prepaid parcel", type: "bool" },
      { key: "campaignVoucherCode", label: "Next-order voucher code (make it in Coupons)", type: "text" },
      { key: "campaignVoucherAmount", label: "Voucher amount (₹)", type: "number", suffix: "₹" },
      { key: "campaignVoucherMinOrder", label: "Voucher minimum order (₹)", type: "number", suffix: "₹" },
    ],
  },
];

const same = (a, b) => String(a ?? "") === String(b ?? "");

const AdminSettings = () => {
  const [data, setData] = useState(null);
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    adminFetch("/settings")
      .then((result) => {
        setData(result);
        setForm(result.values);
      })
      .catch((err) => setError(err.message));
  }, []);

  const changed = useMemo(
    () => (data ? Object.keys(form).filter((key) => !same(form[key], data.values[key])) : []),
    [form, data],
  );

  const save = async (changes) => {
    setSaving(true);
    setMessage("");
    setError("");
    try {
      const result = await adminFetch("/settings", { method: "PUT", body: { changes } });
      setData((current) => ({ ...current, values: result.values }));
      setForm(result.values);
      setMessage(result.message);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const saveChanges = () => save(Object.fromEntries(changed.map((key) => [key, form[key]])));
  const reset = (key) => save({ [key]: null });
  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  if (!data) return <div className="gad-products-page"><p>{error || "Loading…"}</p></div>;

  const renderInput = (field) => {
    const value = form[field.key];
    if (field.type === "bool") {
      return (
        <label className="gad-settings-switch">
          <input type="checkbox" checked={Boolean(value)} onChange={(event) => update(field.key, event.target.checked)} />
          <span>{value ? "On" : "Off"}</span>
        </label>
      );
    }
    if (field.type === "textarea") {
      return (
        <textarea rows={3} value={value ?? ""} placeholder={field.placeholder} onChange={(event) => update(field.key, event.target.value)} />
      );
    }
    return (
      <div className="gad-settings-input">
        <input
          type={field.type === "number" ? "number" : field.type === "date" ? "date" : "text"}
          step={field.step || (field.type === "number" ? "1" : undefined)}
          value={value ?? ""}
          placeholder={field.placeholder}
          onChange={(event) => update(field.key, event.target.value)}
        />
        {field.suffix && <span>{field.suffix}</span>}
      </div>
    );
  };

  return (
    <div className="gad-products-page gad-settings-page">
      <header className="gad-products-header">
        <div>
          <span className="gad-products-eyebrow">MUMMA'S TODDLER / STORE</span>
          <h1>SETTINGS<span>.</span></h1>
          <p>Change how your shop works — no coding or redeploy needed. Changes apply as soon as you save.</p>
        </div>
        <div className="gad-products-header-actions">
          <button type="button" className="gad-products-add" disabled={saving || !changed.length} onClick={saveChanges}>
            <Save size={17} /> {saving ? "SAVING…" : changed.length ? `SAVE ${changed.length} CHANGE${changed.length > 1 ? "S" : ""}` : "SAVED"}
          </button>
        </div>
      </header>

      {message && <p className="gad-products-note">{message}</p>}
      {error && <p className="gad-product-form-error">{error}</p>}

      {SECTIONS.map((section) => (
        <section className="gad-products-panel gad-settings-section" key={section.title}>
          <h2>{section.title}</h2>
          {section.note && <p className="gad-settings-note">{section.note}</p>}
          <div className="gad-settings-grid">
            {section.fields.map((field) => {
              const isDefault = same(data.values[field.key], data.defaults[field.key]);
              return (
                <div className={`gad-settings-field ${field.wide ? "wide" : ""} ${changed.includes(field.key) ? "changed" : ""}`} key={field.key}>
                  <div className="gad-settings-label">
                    <span>{field.label}</span>
                    {!isDefault && (
                      <button type="button" title="Go back to the default" onClick={() => reset(field.key)} disabled={saving}>
                        <RotateCcw size={13} /> Reset
                      </button>
                    )}
                  </div>
                  {renderInput(field)}
                </div>
              );
            })}
          </div>
        </section>
      ))}

      <section className="gad-products-panel gad-settings-section">
        <h2>Connected services</h2>
        <p className="gad-settings-note">
          These use passwords and keys, so they stay in Hostinger → your website → Environment variables (never in the admin panel).
        </p>
        <div className="gad-settings-status">
          <span>
            {data.connected.razorpay ? <CheckCircle2 size={17} /> : <XCircle size={17} />} Online payments (Razorpay):{" "}
            {data.connected.razorpay ? "connected" : "not set up — only Cash on Delivery is offered"}
          </span>
          <span>
            {data.connected.email ? <CheckCircle2 size={17} /> : <XCircle size={17} />} Email (SMTP):{" "}
            {data.connected.email ? "connected" : "not set up — order and back-in-stock emails are skipped"}
          </span>
        </div>
        {form.freeShippingAbove > 0 && form.shippingFee > 0 && (
          <p className="gad-settings-note">
            Customers pay {money(form.shippingFee)} shipping below {money(form.freeShippingAbove)}.
          </p>
        )}
      </section>
    </div>
  );
};

export default AdminSettings;
