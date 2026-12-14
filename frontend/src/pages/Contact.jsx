import { useState } from "react";
import { Link } from "react-router-dom";
import { Mail, MessageCircle, Phone, MapPin, Package } from "lucide-react";

import "../Style/InfoPage.css";
import { InfoBanner } from "./InfoPage";
import { BUSINESS } from "../data/business";
import { policyContext } from "../data/policies";
import { useStoreConfig } from "../storeConfig";
import { api } from "../shopApi";

// Must match the topics the backend accepts (backend/models/Contact.js).
const TOPICS = ["Order help", "Product question", "Returns & refunds", "Warranty", "Other"];

const EMPTY = { name: "", email: "", phone: "", topic: "Order help", orderNumber: "", message: "", website: "" };

export default function Contact() {
  const ctx = policyContext(useStoreConfig(), BUSINESS);
  const [form, setForm] = useState(EMPTY);
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState(null);

  const update = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({
      ...current,
      [name]: name === "phone" ? value.replace(/\D/g, "").slice(0, 10) : value,
    }));
  };

  const submit = async (event) => {
    event.preventDefault();
    setSending(true);
    setStatus(null);
    try {
      const data = await api("/contact", { body: form });
      setStatus({ ok: true, text: data.message || "Thank you — we'll get back to you soon." });
      setForm(EMPTY);
    } catch (error) {
      setStatus({ ok: false, text: error.message });
    } finally {
      setSending(false);
    }
  };

  return (
    <main className="info-page">
      <InfoBanner title="Contact Us" intro="Questions about an order or a product? We're happy to help." />

      <div className="info-body contact-grid">
        <aside className="info-card">
          <section className="info-section">
            <h2>Reach us</h2>
            <div className="contact-ways">
              {ctx.whatsapp && (
                <a
                  className="contact-way"
                  href={`https://wa.me/${ctx.whatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <MessageCircle /> WhatsApp +{ctx.whatsapp}
                </a>
              )}
              {ctx.phone && (
                <a className="contact-way" href={`tel:${ctx.phone.replace(/[^\d+]/g, "")}`}>
                  <Phone /> {ctx.phone}
                </a>
              )}
              {ctx.email && (
                <a className="contact-way" href={`mailto:${ctx.email}`}>
                  <Mail /> {ctx.email}
                </a>
              )}
              <Link className="contact-way" to="/track-order">
                <Package /> Track your order
              </Link>
              {ctx.address && (
                <span className="contact-way">
                  <MapPin /> {ctx.legalName}, {ctx.address}
                </span>
              )}
            </div>
          </section>

          {ctx.grievanceOfficer && (
            <section className="info-section">
              <h2>Grievance Officer</h2>
              <p>{ctx.grievanceOfficer}</p>
            </section>
          )}

          <section className="info-section">
            <h2>Before you write</h2>
            <p>
              Many answers are in our <Link to="/faq">FAQs</Link>,{" "}
              <Link to="/shipping-policy">Shipping Policy</Link> and{" "}
              <Link to="/returns">Returns &amp; Refunds Policy</Link>.
            </p>
          </section>
        </aside>

        <section className="info-card">
          <form className="contact-form" onSubmit={submit}>
            <div className="contact-row">
              <label>
                Your name
                <input name="name" value={form.name} onChange={update} required minLength={2} maxLength={80} autoComplete="name" />
              </label>
              <label>
                Email
                <input name="email" type="email" value={form.email} onChange={update} required autoComplete="email" />
              </label>
            </div>

            <div className="contact-row">
              <label>
                Mobile (optional)
                <input name="phone" type="tel" value={form.phone} onChange={update} inputMode="numeric" autoComplete="tel" />
              </label>
              <label>
                Topic
                <select name="topic" value={form.topic} onChange={update}>
                  {TOPICS.map((topic) => (
                    <option key={topic}>{topic}</option>
                  ))}
                </select>
              </label>
            </div>

            <label>
              Order number (if you have one)
              <input name="orderNumber" value={form.orderNumber} onChange={update} maxLength={20} placeholder="e.g. BBG-7K3M9QX2" />
            </label>

            <label>
              Message
              <textarea name="message" value={form.message} onChange={update} required minLength={10} maxLength={3000} />
            </label>

            {/* Hidden from people; bots fill it in and get ignored. */}
            <label className="contact-honeypot" aria-hidden="true">
              Website
              <input name="website" value={form.website} onChange={update} tabIndex={-1} autoComplete="off" />
            </label>

            {status && <p className={`contact-status ${status.ok ? "ok" : "error"}`}>{status.text}</p>}

            <div>
              <button className="info-button" type="submit" disabled={sending}>
                {sending ? "Sending…" : "Send Message"}
              </button>
            </div>
          </form>
        </section>
      </div>
    </main>
  );
}
