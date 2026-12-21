import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import {
  ChevronRight,
  Heart,
  ShoppingCart,
  Star,
  Check,
  Minus,
  Plus,
  Truck,
  RotateCcw,
  ShieldCheck,
  BadgeCheck,
  BellRing,
  Ruler,
  Play,
  Gift,
  Wallet,
  Clock,
  AlertTriangle,
} from "lucide-react";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";

import "../Style/ProductDetail.css";
import "../Style/Catalogue.css";

import { ageGroups, formatPrice } from "../data/products";
import { addToCart } from "../utils/cart";
import { api, getPreferredPayment, setPreferredPayment } from "../shopApi";
import { legacySlug, useCatalogue } from "../useCatalogue";
import { ProductMedia } from "../components/ProductCard";
import ProductReviews from "../components/ProductReviews";
import { useStoreConfig } from "../storeConfig";
import { dayText, priceOptions } from "../utils/pricing";

// The price block: best price up front, then each way to pay with its price,
// saving and delivery time, so shoppers see exactly what they'll pay.
function PriceBlock({ product, method, onSelect }) {
  const config = useStoreConfig();
  const prices = priceOptions(product, config);
  const { upi, cod } = prices;
  // The option shown as chosen: the shopper's pick if it's offered, else UPI, else COD.
  const chosen = method === "cod" && cod ? "cod" : upi ? "upi" : "cod";
  const choosable = Boolean(upi && cod);

  if (!upi && !cod) {
    return (
      <>
        <div className="pd-price">
          <strong>{formatPrice(product.price)}</strong>
          {product.oldPrice > 0 && <del>{formatPrice(product.oldPrice)}</del>}
          {product.discount && <span>{product.discount}</span>}
        </div>
        <p className="pd-tax">Inclusive of all taxes</p>
      </>
    );
  }

  return (
    <>
      <div className="pd-price">
        <strong>{formatPrice(prices.best)}</strong>
        {prices.mrp > prices.best && <del>MRP {formatPrice(prices.mrp)}</del>}
        {prices.bestSave.percent > 0 && <span>{prices.bestSave.percent}% OFF</span>}
      </div>
      {prices.bestSave.amount > 0 && (
        <p className="pd-save-line">
          You save <b>{formatPrice(prices.bestSave.amount)}</b>
          {upi && " when you pay by UPI"} · Inclusive of all taxes
        </p>
      )}

      <div className="pd-pay-options" role="radiogroup" aria-label="Choose how to pay">
        {upi && (
          <button
            type="button"
            role="radio"
            aria-checked={chosen === "upi"}
            className={`pd-pay-option best ${chosen === "upi" ? "selected" : ""}`}
            onClick={() => onSelect("upi")}
            disabled={!choosable}
          >
            <div className="pd-pay-head">
              <span className="pd-pay-radio" aria-hidden="true" />
              <Wallet size={18} />
              <strong>Pay by UPI</strong>
              <span className="pd-pay-badge">Best price</span>
            </div>
            <div className="pd-pay-price">{formatPrice(upi.price)}</div>
            <div className="pd-pay-note">
              Extra {upi.extraPercent}% off · You save {formatPrice(upi.save.amount)} ({upi.save.percent}%)
              {dayText(upi.delivery) && <> · Delivery in {dayText(upi.delivery)}</>}
            </div>
          </button>
        )}
        {cod && (
          <button
            type="button"
            role="radio"
            aria-checked={chosen === "cod"}
            className={`pd-pay-option ${chosen === "cod" ? "selected" : ""}`}
            onClick={() => onSelect("cod")}
            disabled={!choosable}
          >
            <div className="pd-pay-head">
              <span className="pd-pay-radio" aria-hidden="true" />
              <Truck size={18} />
              <strong>Cash on Delivery</strong>
            </div>
            <div className="pd-pay-price">{formatPrice(cod.price)}</div>
            <div className="pd-pay-note">
              {cod.save.amount > 0 && <>You save {formatPrice(cod.save.amount)} ({cod.save.percent}%) · </>}
              {cod.advance > 0
                ? <>Pay {formatPrice(cod.advance)} online now, {formatPrice(Math.max(0, cod.price - cod.advance))} on delivery</>
                : <>Pay in cash when it arrives</>}
              {dayText(cod.delivery) && <> · Delivery in {dayText(cod.delivery)}</>}
            </div>
          </button>
        )}
        {upi && cod && cod.price > upi.price && (
          <p className="pd-pay-tip">
            {chosen === "cod" ? (
              <>
                💡 Switch to UPI and save {formatPrice(cod.price - upi.price)} more.{" "}
                <button type="button" className="pd-pay-switch" onClick={() => onSelect("upi")}>
                  Pay by UPI instead
                </button>
              </>
            ) : (
              <>💡 Paying by UPI saves you {formatPrice(cod.price - upi.price)} more than Cash on Delivery.</>
            )}
          </p>
        )}
        {config?.shipping && !config.shipping.fee && <p className="pd-pay-free">🚚 Free delivery across India</p>}
      </div>
    </>
  );
}

// Shown while a product has no photos or videos yet.
const emojiViews = [
  { label: "Front", style: "view-front" },
  { label: "Side", style: "view-side" },
  { label: "Close-up", style: "view-zoom" },
  { label: "In the box", style: "view-box" },
];

// Key features shown as tags next to the price (the rest are in the Description tab).
const MAX_TAGS = 4;

const ageLabel = (value) => ageGroups.find((age) => age.value === value)?.label || value;

// "Notify me when back in stock": email or WhatsApp number.
function NotifyMe({ product }) {
  const [contact, setContact] = useState("");
  const [state, setState] = useState({ busy: false, message: "", error: "" });

  const submit = async (event) => {
    event.preventDefault();
    const value = contact.trim();
    const digits = value.replace(/\D/g, "").replace(/^91(?=\d{10}$)/, "");
    const body = value.includes("@") ? { email: value } : { phone: digits };
    setState({ busy: true, message: "", error: "" });
    try {
      const result = await api(`/products/${product.slug}/notify`, { body });
      setState({ busy: false, message: result.message, error: "" });
      setContact("");
    } catch (err) {
      setState({ busy: false, message: "", error: err.message });
    }
  };

  return (
    <form className="pd-notify" id="notify" onSubmit={submit}>
      <strong>
        <BellRing size={18} /> Out of stock — get told when it's back
      </strong>
      <div className="pd-notify-row">
        <input
          value={contact}
          onChange={(event) => setContact(event.target.value)}
          placeholder="Email or WhatsApp number"
          aria-label="Email or WhatsApp number"
          required
        />
        <button type="submit" disabled={state.busy}>
          {state.busy ? "Saving…" : "Notify me"}
        </button>
      </div>
      {state.message && <p className="pd-notify-ok">{state.message}</p>}
      {state.error && <p className="pd-notify-error">{state.error}</p>}
    </form>
  );
}

const ProductDetailContent = ({ product, products }) => {
  const navigate = useNavigate();
  const pageRef = useRef(null);

  // Fade the product in each time a product page opens.
  useGSAP(
    () => {
      gsap.from(".pd-main > *", {
        y: 30,
        opacity: 0,
        duration: 0.6,
        stagger: 0.12,
        ease: "power3.out",
      });
    },
    { scope: pageRef },
  );

  const [activeImage, setActiveImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [wishlisted, setWishlisted] = useState(false);
  const [activeTab, setActiveTab] = useState("description");
  // How the shopper wants to pay; checkout opens with it selected.
  const [payMethod, setPayMethod] = useState(() => getPreferredPayment() || "upi");
  const choosePayMethod = (method) => {
    setPayMethod(method);
    setPreferredPayment(method);
  };

  // Meta Pixel: ViewContent once per product page.
  useEffect(() => {
    try {
      if (typeof window.fbq !== "function") return;
      window.fbq("track", "ViewContent", {
        content_ids: [String(product.slug)],
        content_type: "product",
        content_name: product.name,
        value: Number(product.price) || 0,
        currency: "INR",
      });
    } catch {
      /* never let tracking break the page */
    }
  }, [product.slug, product.name, product.price]);

  // "Notify me" links from the shop jump straight to the form.
  useEffect(() => {
    if (window.location.hash === "#notify") {
      setTimeout(() => document.getElementById("notify")?.scrollIntoView({ behavior: "smooth", block: "center" }), 400);
    }
  }, []);

  // Videos first, then photos; emoji views when there are neither.
  const gallery = [
    ...product.videos.map((src, index) => ({ src, video: true, label: `Video ${index + 1}` })),
    ...product.images.map((src, index) => ({ src, label: `Image ${index + 1}` })),
  ];
  const views = gallery.length ? gallery : emojiViews;
  const current = views[Math.min(activeImage, views.length - 1)];

  // Kit: the products inside it and how much the combo saves.
  const bySlug = Object.fromEntries(products.map((item) => [item.slug, item]));
  const kitItems = product.bundleItems
    .map((item) => ({ ...item, product: bySlug[item.slug] }))
    .filter((item) => item.product);
  const kitWorth = kitItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const kitSaving = Math.max(0, kitWorth - product.price);

  const related = products
    .filter((item) => item.slug !== product.slug)
    .sort(
      (a, b) =>
        (b.category === product.category) - (a.category === product.category) || b.inStock - a.inStock,
    )
    .slice(0, 4);

  const tabs = [
    { key: "description", label: "Description" },
    ...(product.specs.length ? [{ key: "specs", label: "Specifications" }] : []),
    ...(product.sizeGuide.length ? [{ key: "size", label: "Size Guide" }] : []),
  ];

  const handleAddToCart = (sourceElement) => {
    addToCart(product, quantity, sourceElement);

    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  const buyNow = () => {
    setPreferredPayment(payMethod);
    addToCart(product, quantity);
    navigate("/cart");
  };

  const summary = product.shortDescription || product.description;
  const summaryIsLong = summary.length > 110 || summary !== product.description;
  const openDescription = () => {
    setActiveTab("description");
    document.querySelector(".pd-tabs")?.scrollIntoView({ behavior: "smooth" });
  };

  const openSizeGuide = () => {
    setActiveTab("size");
    document.querySelector(".pd-tabs")?.scrollIntoView({ behavior: "smooth" });
  };

  const renderView = (item, large) => {
    if (item.video) {
      return large ? (
        <video key={item.src} src={item.src} controls playsInline autoPlay muted loop />
      ) : (
        <span className="pd-thumb-video">
          <video src={item.src} muted playsInline preload="metadata" />
          <Play size={18} />
        </span>
      );
    }
    if (item.src) return <img src={item.src} alt={`${product.name} – ${item.label}`} />;
    return (
      <span className={`pd-emoji ${item.style} ${large ? "large" : ""}`}>
        {item.style === "view-box" ? (
          <>
            📦<small>{product.icon}</small>
          </>
        ) : (
          product.icon
        )}
      </span>
    );
  };

  return (
    <main className="pd-page" ref={pageRef}>
      {/* BREADCRUMB */}
      <nav className="pd-breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <ChevronRight size={14} />
        <Link to="/shop">Shop</Link>
        <ChevronRight size={14} />
        <Link to={`/shop?category=${encodeURIComponent(product.category)}`}>{product.category}</Link>
        <ChevronRight size={14} />
        <span>{product.name}</span>
      </nav>

      <section className="pd-main">
        {/* GALLERY */}
        <div className="pd-gallery">
          <div className={`pd-main-image product-bg-${product.color}`}>
            {!product.inStock ? (
              <span className="pd-badge badge-soldout">Out of stock</span>
            ) : product.isKit ? (
              <span className="pd-badge badge-kit">🎁 Kit</span>
            ) : (
              product.badge && <span className={`pd-badge badge-${product.badgeColor}`}>{product.badge}</span>
            )}

            <button
              className={`pd-wishlist ${wishlisted ? "active" : ""}`}
              onClick={() => setWishlisted(!wishlisted)}
              aria-label="Add to wishlist"
            >
              <Heart size={22} fill={wishlisted ? "currentColor" : "none"} />
            </button>

            {renderView(current, true)}

            <span className="pd-image-label">{current.label}</span>
          </div>

          {views.length > 1 && (
            <div className="pd-thumbs">
              {views.slice(0, 8).map((item, index) => (
                <button
                  key={item.src || item.label}
                  className={`pd-thumb product-bg-${product.color} ${activeImage === index ? "active" : ""}`}
                  onClick={() => setActiveImage(index)}
                  aria-label={`Show ${item.label}`}
                >
                  {renderView(item, false)}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* INFO */}
        <div className="pd-info">
          <span className="pd-category">{product.category}</span>
          <h1>{product.name}</h1>

          {product.rating > 0 && (
            <div className="pd-rating">
              <span className="pd-stars">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    size={18}
                    fill={star <= Math.round(product.rating) ? "#FFBD00" : "none"}
                    stroke="#FFBD00"
                  />
                ))}
              </span>
              <strong>{product.rating}</strong>
              {product.reviews > 0 && <a href="#reviews">({product.reviews} review{product.reviews > 1 ? "s" : ""})</a>}
            </div>
          )}

          <PriceBlock product={product} method={payMethod} onSelect={choosePayMethod} />

          {product.ageGroups.length > 0 && (
            <div className="pd-ages">
              <span>Suitable for:</span>
              {product.ageGroups.map((age) => (
                <Link key={age} to={`/shop?age=${age}`} className="pd-age-chip">
                  {ageLabel(age)}
                </Link>
              ))}
            </div>
          )}

          {/* Short summary (2 lines) and up to 4 key features as tags; the
              full text and every feature are in the Description tab below. */}
          {summary && <p className="pd-description">{summary}</p>}

          {(product.features.length > 0 || summaryIsLong) && (
            <div className="pd-highlights">
              {product.features.slice(0, MAX_TAGS).map((feature) => (
                <span className="pd-chip" key={feature}>
                  <Check size={13} /> {feature}
                </span>
              ))}
              <button type="button" className="pd-read-more" onClick={openDescription}>
                {product.features.length > MAX_TAGS ? `+${product.features.length - MAX_TAGS} more · ` : ""}
                Read more
              </button>
            </div>
          )}

          {kitItems.length > 0 && (
            <div className="pd-kit">
              <strong>
                <Gift size={18} /> What's in this kit
              </strong>
              <ul>
                {kitItems.map((item) => (
                  <li key={item.slug}>
                    <Link to={`/product/${item.slug}`}>
                      <span className="pd-kit-icon">
                        <ProductMedia product={item.product} />
                      </span>
                      <span className="pd-kit-name">
                        {item.quantity > 1 && `${item.quantity} × `}
                        {item.product.name}
                      </span>
                      <span className="pd-kit-price">{formatPrice(item.product.price * item.quantity)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
              {kitSaving > 0 && (
                <p className="pd-kit-save">
                  Worth {formatPrice(kitWorth)} separately — <b>you save {formatPrice(kitSaving)}</b> with this combo.
                </p>
              )}
            </div>
          )}

          {product.sizeGuide.length > 0 && (
            <button type="button" className="pd-size-link" onClick={openSizeGuide}>
              <Ruler size={16} /> Size guide
            </button>
          )}

          {/* QUANTITY + BUTTONS */}
          {product.inStock ? (
            <div className="pd-buy">
              <div className="pd-quantity">
                <button onClick={() => setQuantity(Math.max(1, quantity - 1))} aria-label="Decrease quantity">
                  <Minus size={16} />
                </button>
                <span>{quantity}</span>
                <button
                  onClick={() => setQuantity(Math.min(10, product.stock || 10, quantity + 1))}
                  aria-label="Increase quantity"
                >
                  <Plus size={16} />
                </button>
              </div>

              <button
                className={`pd-add ${added ? "added" : ""}`}
                onClick={(event) => handleAddToCart(event.currentTarget)}
              >
                {added ? (
                  <>
                    <Check size={18} /> Added to Cart
                  </>
                ) : (
                  <>
                    <ShoppingCart size={18} /> Add to Cart
                  </>
                )}
              </button>

              <button className="pd-buy-now" onClick={buyNow}>
                Buy Now
              </button>
            </div>
          ) : (
            <NotifyMe product={product} />
          )}

          {product.inStock && product.stock > 0 && product.stock <= 5 && (
            <p className="pd-low-stock">
              <Clock size={16} /> Hurry — only {product.stock} left in stock
            </p>
          )}

          {/* TRUST */}
          <div className="pd-trust">
            <div>
              <Truck size={20} />
              <span>Pan India Delivery</span>
            </div>
            <div>
              <RotateCcw size={20} />
              <span>7-Day Easy Returns</span>
            </div>
            <div>
              <ShieldCheck size={20} />
              <span>Secure Payments</span>
            </div>
            <div>
              <BadgeCheck size={20} />
              <span>Baby-Safe Materials</span>
            </div>
          </div>
        </div>
      </section>

      {/* TABS */}
      <section className="pd-tabs">
        <div className="pd-tab-buttons">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              className={activeTab === tab.key ? "active" : ""}
              onClick={() => setActiveTab(tab.key)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="pd-tab-content">
          {activeTab === "specs" ? (
            <table className="pd-specs">
              <tbody>
                {product.specs.map((spec) => (
                  <tr key={spec.label}>
                    <th>{spec.label}</th>
                    <td>{spec.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : activeTab === "size" ? (
            <table className="pd-specs pd-size-table">
              <thead>
                <tr>
                  <th>Size</th>
                  <th>Fits</th>
                </tr>
              </thead>
              <tbody>
                {product.sizeGuide.map((row) => (
                  <tr key={row.label}>
                    <th>{row.label}</th>
                    <td>{row.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <>
              <p style={{ whiteSpace: "pre-line" }}>{product.description}</p>
              {product.features.length > 0 && (
                <ul className="pd-features">
                  {product.features.map((feature) => (
                    <li key={feature}>
                      <Check size={17} /> {feature}
                    </li>
                  ))}
                </ul>
              )}
              <p className="pd-safety">
                <AlertTriangle size={17} />
                <span>
                  <b>Safety first:</b> always use under adult supervision and follow the age guidance and instructions in
                  the box. Keep small parts, batteries and packaging away from children under 3.
                </span>
              </p>
            </>
          )}
        </div>
      </section>

      <ProductReviews product={product} />

      {/* RELATED */}
      {related.length > 0 && (
        <section className="pd-related">
          <h2>You May Also Like</h2>
          <span className="pd-underline"></span>

          <div className="pd-related-grid">
            {related.map((item) => (
              <Link to={`/product/${item.slug}`} className="pd-related-card" key={item.slug}>
                <div className={`pd-related-image product-bg-${item.color}`}>
                  <ProductMedia product={item} />
                </div>
                <div className="pd-related-info">
                  <h3>{item.name}</h3>
                  {item.rating > 0 && (
                    <div className="pd-related-rating">
                      <Star size={14} fill="#FFBD00" stroke="#FFBD00" />
                      {item.rating}
                    </div>
                  )}
                  <div className="pd-related-price">
                    <strong>{formatPrice(item.price)}</strong>
                    {item.oldPrice > 0 && <del>{formatPrice(item.oldPrice)}</del>}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </main>
  );
};

/*
  The "key" makes React start the page fresh for every product, so the
  gallery, quantity and tabs reset when you open another product.
*/
const ProductDetail = () => {
  const { id } = useParams();
  const { products, loading, live } = useCatalogue();

  // Old number links (/product/3) move to the product's name address.
  const oldSlug = /^\d+$/.test(id) ? legacySlug(id) : null;
  if (oldSlug) return <Navigate to={`/product/${oldSlug}`} replace />;

  const product = products.find((item) => item.slug === id);

  // Renamed product: its old address moves to the new one.
  const renamed = !product && products.find((item) => item.oldSlugs?.includes(id));
  if (renamed) return <Navigate to={`/product/${renamed.slug}`} replace />;

  if (!product) {
    return (
      <main className="pd-page">
        <div className="pd-not-found">
          {loading ? (
            <p>Loading…</p>
          ) : !live ? (
            <>
              <h1>We couldn't load this product</h1>
              <p>Please check your internet connection and try again.</p>
              <button type="button" className="pd-retry" onClick={() => window.location.reload()}>
                Try again
              </button>
            </>
          ) : (
            <>
              <h1>Product not found</h1>
              <p>This product may have been removed or the link is wrong.</p>
              <Link to="/shop">Back to Shop</Link>
            </>
          )}
        </div>
      </main>
    );
  }

  return <ProductDetailContent key={product.slug} product={product} products={products} />;
};

export default ProductDetail;
