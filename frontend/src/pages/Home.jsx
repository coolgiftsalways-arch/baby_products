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

import { categories, products, formatPrice } from "../data/products";
import { addToCart } from "../utils/cart";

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

  // Adds to cart, plays the navbar animation, and shows "Added" on the button
  const handleAddToCart = (product, sourceElement) => {
    addToCart(product, 1, sourceElement);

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

                {/* CLICK IMAGE -> PRODUCT PAGE */}
                <Link
                  to={`/product/${product.id}`}
                  className="product-emoji product-link"
                  aria-label={product.name}
                >
                  {product.icon}
                </Link>
              </div>

              {/* PRODUCT INFORMATION */}
              <div className="product-info">
                {/* CLICK NAME -> PRODUCT PAGE */}
                <h3>
                  <Link to={`/product/${product.id}`} className="product-link">
                    {product.name}
                  </Link>
                </h3>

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
                    onClick={(event) =>
                      handleAddToCart(product, event.currentTarget)
                    }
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
