import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Heart,
  ShoppingCart,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Star,
  ShieldCheck,
  Award,
  Truck,
  Clock,
  Headphones,
  Check,
} from "lucide-react";

import Hero from "../components/Hero";
import "../Style/Home.css";

const categories = [
  { name: "Baby Monitors", icon: "📹", color: "pink" },
  { name: "Bottle Warmers", icon: "🍼", color: "peach" },
  { name: "Sterilizers", icon: "🧴", color: "lavender" },
  { name: "Nasal Aspirators", icon: "💧", color: "blue" },
  { name: "Sleep Aids & Night Lights", icon: "🐰", color: "yellow" },
  { name: "Baby Carriers", icon: "👶", color: "purple" },
  { name: "Safety Gadgets", icon: "🛡️", color: "cream" },
  { name: "Feeding Gadgets", icon: "🥤", color: "sky" },
];

const products = [
  {
    id: 1,
    name: "WiFi Baby Monitor with HD Camera",
    icon: "📹",
    rating: 4.8,
    reviews: "1,426",
    price: 4999,
    oldPrice: 6499,
    discount: "23% OFF",
    badge: "Bestseller",
    badgeColor: "pink",
    color: "pink",
  },
  {
    id: 2,
    name: "Bottle Warmer (Fast & Safe)",
    icon: "🍼",
    rating: 4.7,
    reviews: "892",
    price: 2299,
    oldPrice: 2999,
    discount: "30% OFF",
    badge: "30% OFF",
    badgeColor: "pink",
    color: "peach",
  },
  {
    id: 3,
    name: "UV Baby Bottle Sterilizer",
    icon: "🧴",
    rating: 4.9,
    reviews: "603",
    price: 3999,
    oldPrice: 4999,
    discount: "20% OFF",
    badge: "New",
    badgeColor: "green",
    color: "lavender",
  },
  {
    id: 4,
    name: "Baby Nasal Aspirator (Electric)",
    icon: "💧",
    rating: 4.6,
    reviews: "370",
    price: 1999,
    oldPrice: 2499,
    discount: "20% OFF",
    badge: "Hot",
    badgeColor: "orange",
    color: "blue",
  },
  {
    id: 5,
    name: "Ergonomic Baby Carrier",
    icon: "👶",
    rating: 4.8,
    reviews: "521",
    price: 3499,
    oldPrice: 4299,
    discount: "19% OFF",
    color: "purple",
  },
  {
    id: 6,
    name: "Baby Night Lamp (Rechargeable)",
    icon: "🐰",
    rating: 4.7,
    reviews: "718",
    price: 1299,
    oldPrice: 1799,
    discount: "28% OFF",
    color: "yellow",
  },
  {
    id: 7,
    name: "Baby Feeding Cup (Leak Proof)",
    icon: "🥤",
    rating: 4.6,
    reviews: "428",
    price: 799,
    oldPrice: 1099,
    discount: "27% OFF",
    color: "sky",
  },
  {
    id: 8,
    name: "Electric Steam Sterilizer (Multi Bottle)",
    icon: "🍼",
    rating: 4.8,
    reviews: "312",
    price: 3199,
    oldPrice: 3999,
    discount: "20% OFF",
    color: "peach",
  },
  {
    id: 9,
    name: "Baby Safety Monitor (Door & Motion)",
    icon: "🛡️",
    rating: 4.5,
    reviews: "267",
    price: 1499,
    oldPrice: 1999,
    discount: "25% OFF",
    color: "cream",
  },
];

const formatPrice = (price) => `₹${price.toLocaleString("en-IN")}`;

const Home = () => {
  const navigate = useNavigate();

  const [wishlist, setWishlist] = useState([]);
  const [addedProducts, setAddedProducts] = useState([]);

  const toggleWishlist = (id) => {
    setWishlist((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id],
    );
  };

  const addToCart = (product) => {
    const existingCart = JSON.parse(
      localStorage.getItem("babyGadgeteCart") || "[]",
    );

    const existingProduct = existingCart.find((item) => item.id === product.id);

    let updatedCart;

    if (existingProduct) {
      updatedCart = existingCart.map((item) =>
        item.id === product.id
          ? { ...item, quantity: item.quantity + 1 }
          : item,
      );
    } else {
      updatedCart = [...existingCart, { ...product, quantity: 1 }];
    }

    localStorage.setItem("babyGadgeteCart", JSON.stringify(updatedCart));

    setAddedProducts((previous) =>
      previous.includes(product.id) ? previous : [...previous, product.id],
    );

    setTimeout(() => {
      setAddedProducts((previous) =>
        previous.filter((id) => id !== product.id),
      );
    }, 1500);
  };

  const buyNow = (product) => {
    addToCart(product);
    navigate("/cart");
  };

  return (
    <main className="home-page">
      {/* HERO SECTION */}
      <Hero />

      {/* SHOP BY CATEGORY */}
      <section className="home-section category-section">
        <div className="section-heading">
          <div>
            <h2>Shop by Category</h2>
            <span className="heading-underline"></span>
          </div>

          <Link to="/shop" className="view-all">
            View All <ArrowRight size={17} />
          </Link>
        </div>

        <div className="category-grid">
          {categories.map((category, index) => (
            <Link
              to={`/shop?category=${encodeURIComponent(category.name)}`}
              className={`category-card category-${category.color}`}
              key={index}
            >
              <div className="category-icon">{category.icon}</div>

              <h3>{category.name}</h3>

              <span className="category-arrow">
                <ArrowRight size={15} />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* TRENDING PRODUCTS */}
      <section className="home-section trending-section">
        <div className="section-heading">
          <div>
            <h2>Trending Baby Gadgets</h2>
            <span className="heading-underline"></span>
          </div>

          <div className="product-navigation">
            <button
              aria-label="Previous products"
              onClick={() =>
                document.querySelector(".product-grid").scrollBy({
                  left: -350,
                  behavior: "smooth",
                })
              }
            >
              <ChevronLeft size={21} />
            </button>

            <button
              aria-label="Next products"
              onClick={() =>
                document.querySelector(".product-grid").scrollBy({
                  left: 350,
                  behavior: "smooth",
                })
              }
            >
              <ChevronRight size={21} />
            </button>
          </div>
        </div>

        <div className="product-grid">
          {products.map((product) => (
            <article className="product-card" key={product.id}>
              {/* PRODUCT IMAGE */}
              <div className={`product-image product-image-${product.color}`}>
                {product.badge && (
                  <span className={`product-badge badge-${product.badgeColor}`}>
                    {product.badge}
                  </span>
                )}

                <button
                  className={`wishlist-button ${
                    wishlist.includes(product.id) ? "wishlisted" : ""
                  }`}
                  onClick={() => toggleWishlist(product.id)}
                  aria-label="Add to wishlist"
                >
                  <Heart
                    size={21}
                    fill={
                      wishlist.includes(product.id) ? "currentColor" : "none"
                    }
                  />
                </button>

                <div className="product-emoji">{product.icon}</div>
              </div>

              {/* PRODUCT INFORMATION */}
              <div className="product-info">
                <h3>{product.name}</h3>

                <div className="product-rating">
                  <Star size={16} fill="#FFBD00" stroke="#FFBD00" />
                  <strong>{product.rating}</strong>
                  <span>({product.reviews})</span>
                </div>

                <div className="product-price">
                  <strong>{formatPrice(product.price)}</strong>
                  <del>{formatPrice(product.oldPrice)}</del>
                </div>

                <span className="discount-label">{product.discount}</span>

                {/* PRODUCT BUTTONS */}
                <div className="product-actions">
                  <button
                    className={`add-cart-button ${
                      addedProducts.includes(product.id) ? "added" : ""
                    }`}
                    onClick={() => addToCart(product)}
                  >
                    {addedProducts.includes(product.id) ? (
                      <>
                        <Check size={16} />
                        Added
                      </>
                    ) : (
                      <>
                        <ShoppingCart size={16} />
                        Add to Cart
                      </>
                    )}
                  </button>

                  <button
                    className="buy-now-button"
                    onClick={() => buyNow(product)}
                  >
                    Buy Now
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>

        <div className="all-products-button">
          <Link to="/shop">
            Explore All Products <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      {/* TRUST BENEFITS */}
      <section className="home-benefits">
        <div className="benefit-item">
          <ShieldCheck />
          <div>
            <strong>100% Baby Safe</strong>
            <span>Quality Materials</span>
          </div>
        </div>

        <div className="benefit-item">
          <Award />
          <div>
            <strong>Trusted Brand</strong>
            <span>Quality Products</span>
          </div>
        </div>

        <div className="benefit-item">
          <Truck />
          <div>
            <strong>Pan India Delivery</strong>
            <span>Fast Shipping</span>
          </div>
        </div>

        <div className="benefit-item">
          <Clock />
          <div>
            <strong>7-Day Easy Returns</strong>
            <span>Shop With Confidence</span>
          </div>
        </div>

        <div className="benefit-item">
          <Headphones />
          <div>
            <strong>Friendly Support</strong>
            <span>We're Here to Help</span>
          </div>
        </div>
      </section>
    </main>
  );
};

export default Home;
