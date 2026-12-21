
import { Link } from "react-router-dom";

import {
  Baby,
  Home,
  ShoppingBag,
  Info,
  MapPin,
  Camera,
  Milk,
  Layers,
  ShieldCheck,
  Grid2X2,
  Headphones,
  CircleHelp,
  RefreshCw,
  FileText,
  Truck,
  LockKeyhole,
  ToyBrick,
  Bath,
  BedDouble,
  Moon,
  Droplet,
  CupSoda,
} from "lucide-react";

import { useState } from "react";
import "../Style/Footer.css";
import { api } from "../shopApi";
import { BUSINESS } from "../data/business";
import { useStoreConfig } from "../storeConfig";
import { useCatalogue } from "../useCatalogue";

const CATEGORY_ICONS = {
  "Baby Monitors": Camera,
  "Bottle Warmers": Milk,
  Sterilizers: Layers,
  "Nasal Aspirators": Droplet,
  "Sleep Aids & Night Lights": Moon,
  "Baby Carriers": Baby,
  "Safety Gadgets": ShieldCheck,
  "Feeding Gadgets": CupSoda,
  "Toys & Learning": ToyBrick,
  "Bath Toys": Bath,
  "Cribs & Playpens": BedDouble,
};

// Instagram icon
const InstagramIcon = () => (
  <svg viewBox="0 0 24 24" fill="none">
    <rect
      x="3"
      y="3"
      width="18"
      height="18"
      rx="5"
      stroke="currentColor"
      strokeWidth="2"
    />
    <circle
      cx="12"
      cy="12"
      r="4"
      stroke="currentColor"
      strokeWidth="2"
    />
    <circle cx="17.5" cy="6.5" r="1.2" fill="currentColor" />
  </svg>
);

// Gmail icon
const GmailIcon = () => (
  <svg viewBox="0 0 24 24" fill="none">
    <path
      d="M3 6L12 13L21 6"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <rect
      x="3"
      y="5"
      width="18"
      height="14"
      rx="2"
      stroke="currentColor"
      strokeWidth="2"
    />
  </svg>
);

// WhatsApp icon
const WhatsAppIcon = () => (
  <svg viewBox="0 0 24 24" fill="none">
    <path
      d="M20 11.5a8 8 0 0 1-11.8 7L4 20l1.5-4.1A8 8 0 1 1 20 11.5Z"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <path
      d="M9 8.5c.3 2 2 3.8 4 4.5l1-1 2 1c-.5 2-2 2.5-4 1.5-3-1.5-4.5-4-4-5.5.3-.7.7-.8 1-.5Z"
      fill="currentColor"
    />
  </svg>
);

const FacebookIcon = () => (
  <svg viewBox="0 0 24 24" fill="none">
    <path
      d="M14 8h3V4h-3a4 4 0 0 0-4 4v2H7v4h3v6h4v-6h3l1-4h-4V8Z"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinejoin="round"
    />
  </svg>
);

const YouTubeIcon = () => (
  <svg viewBox="0 0 24 24" fill="none">
    <rect x="2.5" y="5.5" width="19" height="13" rx="4" stroke="currentColor" strokeWidth="2" />
    <path d="M10 9.5v5l4.5-2.5L10 9.5Z" fill="currentColor" />
  </svg>
);

// Email sign-up: offers and new arrivals (POST /api/newsletter).
const Newsletter = () => {
  const [email, setEmail] = useState("");
  const [state, setState] = useState({ status: "idle", message: "" });

  const submit = async (event) => {
    event.preventDefault();
    setState({ status: "sending", message: "" });
    try {
      const { message } = await api("/newsletter", { body: { email } });
      setState({ status: "done", message: message || "Thank you for joining!" });
      setEmail("");
      window.fbq?.("track", "Lead", { content_name: "Newsletter" });
    } catch (error) {
      setState({ status: "error", message: error.message });
    }
  };

  return (
    <form className="footer-newsletter" onSubmit={submit}>
      <div className="footer-newsletter-text">
        <strong>Get offers &amp; new arrivals first 💌</strong>
        <span>Parenting tips and members-only deals. No spam.</span>
      </div>
      <div className="footer-newsletter-row">
        <input
          type="email"
          required
          placeholder="Your email address"
          aria-label="Email address"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
        <button type="submit" disabled={state.status === "sending"}>
          {state.status === "sending" ? "Joining…" : "Join"}
        </button>
      </div>
      {state.message && (
        <p className={`footer-newsletter-message ${state.status === "error" ? "error" : ""}`} role="status">
          {state.message}
        </p>
      )}
    </form>
  );
};

const Footer = () => {
  // Contact links from Admin → Settings.
  const config = useStoreConfig();
  const support = config?.support || {};
  const legal = config?.business || {};
  const facebook = support.facebook;
  const youtube = support.youtube;
  const { products } = useCatalogue();
  const instagram = support.instagram || BUSINESS.instagram;
  const email = support.email || BUSINESS.email;
  const whatsapp = String(support.whatsapp || BUSINESS.whatsapp || "").replace(/\D/g, "");
  const quickLinks = [
    { name: "Home", path: "/", icon: Home },
    { name: "Shop", path: "/shop", icon: ShoppingBag },
    { name: "About Us", path: "/about", icon: Info },
    { name: "Track Order", path: "/track-order", icon: MapPin },
  ];

  // Categories that have products, most products first (up to 5).
  const counts = products.reduce((map, product) => {
    if (product.category && product.category !== "Other") map.set(product.category, (map.get(product.category) || 0) + 1);
    return map;
  }, new Map());
  const categories = [
    ...[...counts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name]) => ({
        name,
        path: `/shop?category=${encodeURIComponent(name)}`,
        icon: CATEGORY_ICONS[name] || Grid2X2,
      })),
    { name: "View All Categories", path: "/shop", icon: Grid2X2 },
  ];

  const supportLinks = [
    { name: "Contact Us", path: "/contact", icon: Headphones },
    { name: "FAQs", path: "/faq", icon: CircleHelp },
    { name: "Shipping Policy", path: "/shipping-policy", icon: Truck },
    { name: "Returns & Refunds", path: "/returns", icon: RefreshCw },
    { name: "Cancellation Policy", path: "/cancellation-policy", icon: FileText },
    { name: "Privacy Policy", path: "/privacy-policy", icon: ShieldCheck },
    { name: "Terms & Conditions", path: "/terms", icon: FileText },
  ];

  return (
    <footer className="footer">

      <Newsletter />

      <div className="footer-main">

        {/* BRAND */}
        <div className="footer-brand-column">

          <Link to="/" className="footer-logo">
            <div className="footer-logo-icon">
              <Baby size={42} strokeWidth={2} />
            </div>

            <div className="footer-logo-text">
              <h2>Mumma's Toddler</h2>
              <span>Baby Gadgets & Smart Essentials</span>
            </div>
          </Link>

          <p className="footer-description">
            Your one-stop destination for smart, safe and reliable
            baby gadgets that make parenting easier and happier.
            <span className="footer-heart"> 💛</span>
          </p>

        </div>

        {/* QUICK LINKS */}
        <div className="footer-column">

          <h3>Quick Links</h3>
          <span className="footer-heading-line"></span>

          <div className="footer-links">
            {quickLinks.map((item) => {
              const Icon = item.icon;

              return (
                <Link to={item.path} key={item.name}>
                  <Icon size={21} />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </div>

        </div>

        {/* SHOP CATEGORIES */}
        <div className="footer-column">

          <h3>Shop by Category</h3>
          <span className="footer-heading-line"></span>

          <div className="footer-links">
            {categories.map((item) => {
              const Icon = item.icon;

              return (
                <Link to={item.path} key={item.name}>
                  <Icon size={21} />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </div>

        </div>

        {/* CUSTOMER SUPPORT */}
        <div className="footer-column">

          <h3>Customer Support</h3>
          <span className="footer-heading-line"></span>

          <div className="footer-links">
            {supportLinks.map((item) => {
              const Icon = item.icon;

              return (
                <Link to={item.path} key={item.name}>
                  <Icon size={21} />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </div>

        </div>

        {/* RIGHT COLUMN */}
        <div className="footer-right-column">

          <div className="footer-trust-list">

            <div className="footer-trust-item">
              <Truck size={35} />
              <div>
                <strong>Pan India Delivery</strong>
                <span>Fast & Reliable</span>
              </div>
            </div>

            <div className="footer-trust-item">
              <ShieldCheck size={35} />
              <div>
                <strong>100% Baby Safe</strong>
                <span>Quality Materials</span>
              </div>
            </div>

            <div className="footer-trust-item">
              <RefreshCw size={35} />
              <div>
                <strong>7-Day Easy Returns</strong>
                <span>Hassle-Free</span>
              </div>
            </div>

          </div>

          {/* SOCIAL ICONS */}
          <div className="footer-social">

            <h3>{instagram || facebook || youtube ? "Follow Us" : "Talk to Us"}</h3>
            <span className="footer-heading-line"></span>

            <div className="footer-social-icons">

              {instagram && (
              <a
                href={instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="social-instagram"
                aria-label="Instagram"
              >
                <InstagramIcon />
              </a>
              )}

              {facebook && (
              <a
                href={facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="social-facebook"
                aria-label="Facebook"
              >
                <FacebookIcon />
              </a>
              )}

              {youtube && (
              <a
                href={youtube}
                target="_blank"
                rel="noopener noreferrer"
                className="social-youtube"
                aria-label="YouTube"
              >
                <YouTubeIcon />
              </a>
              )}

              {email && (
              <a
                href={`mailto:${email}`}
                className="social-gmail"
                aria-label="Gmail"
              >
                <GmailIcon />
              </a>
              )}

              {whatsapp && (
              <a
                href={`https://wa.me/${whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="social-whatsapp"
                aria-label="WhatsApp"
              >
                <WhatsAppIcon />
              </a>
              )}

            </div>

          </div>

        </div>

      </div>

      {/* BOTTOM BAR */}
      <div className="footer-bottom">

        <div className="footer-copyright">
          © {new Date().getFullYear()} Mumma's Toddler. All Rights Reserved.
          {(legal.legalName || legal.address || legal.gstin) && (
            <div className="footer-legal">
              {[legal.legalName, legal.address, legal.gstin && `GSTIN: ${legal.gstin}`].filter(Boolean).join(" · ")}
            </div>
          )}
        </div>

        <div className="footer-payment">

          <div className="secure-payment">
            <LockKeyhole size={21} />
            <strong>Secure Payments</strong>
          </div>

          <span className="payment-logo">Razorpay</span>
          <span className="payment-logo upi-logo">UPI</span>
          <span className="payment-logo visa-logo">VISA</span>
          <span className="payment-logo mastercard-logo">●●</span>
          <span className="payment-logo">RuPay</span>
          <span className="payment-logo paytm-logo">Paytm</span>

        </div>

      </div>

    </footer>
  );
};

export default Footer;
