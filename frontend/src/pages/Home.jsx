import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Award,
  Truck,
  Clock,
  Headphones,
} from "lucide-react";

import Hero from "../components/Hero";
import HomeVideos from "../components/HomeVideos";
import ProductCard from "../components/ProductCard";
import "../Style/Home.css";
import "../Style/Catalogue.css";

import { ageGroups, categories } from "../data/products";
import { addToCart } from "../utils/cart";
import { useCatalogue } from "../useCatalogue";

const Home = () => {
  const navigate = useNavigate();
  const { products } = useCatalogue();
  const kits = products.filter((product) => product.isKit);
  // Kits get their own row, so "Trending" shows the single products.
  const trending = products.filter((product) => !product.isKit);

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

      {/* SHOP BY AGE */}
      <section className="home-section">
        <div className="section-heading">
          <div>
            <h2>Shop by Age</h2>
            <span className="heading-underline"></span>
          </div>
        </div>

        <div className="age-grid">
          {ageGroups.map((age) => (
            <Link to={`/shop?age=${age.value}`} className={`age-card age-card-${age.color}`} key={age.value}>
              <span className="age-card-icon">{age.icon}</span>
              <div>
                <strong>{age.label}</strong>
                <span>
                  {products.filter((product) => product.ageGroups.includes(age.value)).length} products
                </span>
              </div>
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
                document.querySelector(".trending-section .product-grid").scrollBy({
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
                document.querySelector(".trending-section .product-grid").scrollBy({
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
          {trending.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              wishlisted={wishlist.includes(product.id)}
              onWishlist={toggleWishlist}
              added={addedProducts.includes(product.id)}
              onAdd={handleAddToCart}
              onBuy={buyNow}
            />
          ))}
        </div>

        <div className="all-products-button">
          <Link to="/shop">
            Explore All Products <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      {/* READY-MADE KITS */}
      {kits.length > 0 && (
        <section className="home-section">
          <div className="section-heading">
            <div>
              <h2>Ready-Made Kits &amp; Combos</h2>
              <span className="heading-underline"></span>
            </div>
            <Link to="/shop?kits=1" className="view-all">
              View All <ArrowRight size={17} />
            </Link>
          </div>

          <div className="product-grid kits-grid">
            {kits.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                wishlisted={wishlist.includes(product.id)}
                onWishlist={toggleWishlist}
                added={addedProducts.includes(product.id)}
                onAdd={handleAddToCart}
                onBuy={buyNow}
              />
            ))}
          </div>
        </section>
      )}

      {/* PRODUCT VIDEOS (Admin → Homepage) */}
      <HomeVideos />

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
