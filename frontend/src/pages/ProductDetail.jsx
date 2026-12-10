import { useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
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
} from "lucide-react";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";

import "../Style/ProductDetail.css";

import { products, formatPrice } from "../data/products";
import { addToCart } from "../utils/cart";

/*
  PRODUCT IMAGES
  Put real photos in public/products/ and add them to a product in
  src/data/products.js, for example:
    images: ["/products/1-1.png", "/products/1-2.png",
             "/products/1-3.png", "/products/1-4.png"],
  Until then, the page shows 4 emoji views for each product.
*/
const emojiViews = [
  { label: "Front", style: "view-front" },
  { label: "Side", style: "view-side" },
  { label: "Close-up", style: "view-zoom" },
  { label: "In the box", style: "view-box" },
];

const ProductDetailContent = ({ id }) => {
  const navigate = useNavigate();
  const pageRef = useRef(null);

  const product = products.find((item) => item.id === Number(id));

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

  if (!product) {
    return (
      <main className="pd-page" ref={pageRef}>
        <div className="pd-not-found">
          <h1>Product not found</h1>
          <p>This product may have been removed or the link is wrong.</p>
          <Link to="/shop">Back to Shop</Link>
        </div>
      </main>
    );
  }

  const gallery = product.images?.length
    ? product.images.map((src, index) => ({ src, label: `Image ${index + 1}` }))
    : emojiViews;

  const related = products
    .filter((item) => item.id !== product.id)
    .sort(
      (a, b) =>
        (b.category === product.category) - (a.category === product.category),
    )
    .slice(0, 4);

  const handleAddToCart = (sourceElement) => {
    addToCart(product, quantity, sourceElement);

    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  const buyNow = () => {
    addToCart(product, quantity);
    navigate("/cart");
  };

  const renderImage = (item, large) =>
    item.src ? (
      <img src={item.src} alt={`${product.name} – ${item.label}`} />
    ) : (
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

  return (
    <main className="pd-page" ref={pageRef}>
      {/* BREADCRUMB */}
      <nav className="pd-breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <ChevronRight size={14} />
        <Link to="/shop">Shop</Link>
        <ChevronRight size={14} />
        <Link to={`/shop?category=${encodeURIComponent(product.category)}`}>
          {product.category}
        </Link>
        <ChevronRight size={14} />
        <span>{product.name}</span>
      </nav>

      <section className="pd-main">
        {/* GALLERY */}
        <div className="pd-gallery">
          <div className={`pd-main-image product-bg-${product.color}`}>
            {product.badge && (
              <span className={`pd-badge badge-${product.badgeColor}`}>
                {product.badge}
              </span>
            )}

            <button
              className={`pd-wishlist ${wishlisted ? "active" : ""}`}
              onClick={() => setWishlisted(!wishlisted)}
              aria-label="Add to wishlist"
            >
              <Heart size={22} fill={wishlisted ? "currentColor" : "none"} />
            </button>

            {renderImage(gallery[activeImage], true)}

            <span className="pd-image-label">{gallery[activeImage].label}</span>
          </div>

          <div className="pd-thumbs">
            {gallery.slice(0, 4).map((item, index) => (
              <button
                key={item.label}
                className={`pd-thumb product-bg-${product.color} ${
                  activeImage === index ? "active" : ""
                }`}
                onClick={() => setActiveImage(index)}
                aria-label={`Show ${item.label}`}
              >
                {renderImage(item, false)}
              </button>
            ))}
          </div>
        </div>

        {/* INFO */}
        <div className="pd-info">
          <span className="pd-category">{product.category}</span>
          <h1>{product.name}</h1>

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
            <span>({product.reviews} reviews)</span>
          </div>

          <div className="pd-price">
            <strong>{formatPrice(product.price)}</strong>
            <del>{formatPrice(product.oldPrice)}</del>
            <span>{product.discount}</span>
          </div>
          <p className="pd-tax">Inclusive of all taxes</p>

          <p className="pd-description">{product.description}</p>

          <ul className="pd-features">
            {product.features.map((feature) => (
              <li key={feature}>
                <Check size={17} /> {feature}
              </li>
            ))}
          </ul>

          {/* QUANTITY + BUTTONS */}
          <div className="pd-buy">
            <div className="pd-quantity">
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                aria-label="Decrease quantity"
              >
                <Minus size={16} />
              </button>
              <span>{quantity}</span>
              <button
                onClick={() => setQuantity(Math.min(10, quantity + 1))}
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
          {[
            { key: "description", label: "Description" },
            { key: "specs", label: "Specifications" },
          ].map((tab) => (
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
          {activeTab === "description" ? (
            <>
              <p>{product.description}</p>
              <ul className="pd-features">
                {product.features.map((feature) => (
                  <li key={feature}>
                    <Check size={17} /> {feature}
                  </li>
                ))}
              </ul>
            </>
          ) : (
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
          )}
        </div>
      </section>

      {/* RELATED */}
      <section className="pd-related">
        <h2>You May Also Like</h2>
        <span className="pd-underline"></span>

        <div className="pd-related-grid">
          {related.map((item) => (
            <Link
              to={`/product/${item.id}`}
              className="pd-related-card"
              key={item.id}
            >
              <div className={`pd-related-image product-bg-${item.color}`}>
                {item.icon}
              </div>
              <div className="pd-related-info">
                <h3>{item.name}</h3>
                <div className="pd-related-rating">
                  <Star size={14} fill="#FFBD00" stroke="#FFBD00" />
                  {item.rating}
                </div>
                <div className="pd-related-price">
                  <strong>{formatPrice(item.price)}</strong>
                  <del>{formatPrice(item.oldPrice)}</del>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
};

/*
  The "key" makes React start the page fresh for every product, so the
  gallery, quantity and tabs reset when you open another product.
*/
const ProductDetail = () => {
  const { id } = useParams();
  return <ProductDetailContent key={id} id={id} />;
};

export default ProductDetail;
