import { useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  Heart,
  ShoppingCart,
  Star,
  Check,
  Search,
  ChevronRight,
  PackageSearch,
} from "lucide-react";

import "../Style/Home.css";
import "../Style/Shop.css";

import { categories, products, formatPrice } from "../data/products";
import { addToCart } from "../utils/cart";

const sortOptions = [
  { value: "featured", label: "Featured" },
  { value: "price-low", label: "Price: Low to High" },
  { value: "price-high", label: "Price: High to Low" },
  { value: "rating", label: "Top Rated" },
  { value: "discount", label: "Biggest Discount" },
];

const discountPercent = (product) =>
  Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100);

const Shop = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const activeCategory = searchParams.get("category") || "All";

  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("featured");

  const [wishlist, setWishlist] = useState([]);
  const [addedProducts, setAddedProducts] = useState([]);

  const setCategory = (name) => {
    if (name === "All") {
      setSearchParams({});
    } else {
      setSearchParams({ category: name });
    }
  };

  const clearFilters = () => {
    setCategory("All");
    setSearch("");
    setSortBy("featured");
  };

  const visibleProducts = useMemo(() => {
    const term = search.trim().toLowerCase();

    const filtered = products.filter((product) => {
      if (activeCategory !== "All" && product.category !== activeCategory) {
        return false;
      }
      if (term && !product.name.toLowerCase().includes(term)) {
        return false;
      }
      return true;
    });

    const sorted = [...filtered];
    if (sortBy === "price-low") sorted.sort((a, b) => a.price - b.price);
    if (sortBy === "price-high") sorted.sort((a, b) => b.price - a.price);
    if (sortBy === "rating") sorted.sort((a, b) => b.rating - a.rating);
    if (sortBy === "discount") {
      sorted.sort((a, b) => discountPercent(b) - discountPercent(a));
    }
    return sorted;
  }, [activeCategory, search, sortBy]);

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
    <main className="shop-page">
      {/* SHOP BANNER */}
      <section className="shop-banner">
        <div className="shop-banner-inner">
          <nav className="shop-breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <ChevronRight size={14} />
            <span>Shop</span>
            {activeCategory !== "All" && (
              <>
                <ChevronRight size={14} />
                <span>{activeCategory}</span>
              </>
            )}
          </nav>

          <h1>
            {activeCategory === "All"
              ? "Shop All Baby Gadgets"
              : activeCategory}
          </h1>
          <p>
            Smart, safe and parent-approved essentials, delivered across India.
          </p>

          <label className="shop-search">
            <Search size={19} />
            <input
              type="search"
              placeholder="Search monitors, warmers, sterilizers…"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>
        </div>
      </section>

      {/* CATEGORY PILLS */}
      <section className="shop-categories">
        {[{ name: "All", icon: "✨" }, ...categories].map((category) => (
          <button
            key={category.name}
            className={`shop-category-pill ${
              activeCategory === category.name ? "active" : ""
            }`}
            onClick={() => setCategory(category.name)}
          >
            <span>{category.icon}</span>
            {category.name}
          </button>
        ))}
      </section>

      <section className="shop-layout">
        {/* PRODUCT LISTING */}
        <div className="shop-results">
          <div className="shop-toolbar">
            <p>
              Showing <strong>{visibleProducts.length}</strong> of{" "}
              {products.length} products
            </p>

            <label className="shop-sort">
              Sort by
              <select
                value={sortBy}
                onChange={(event) => setSortBy(event.target.value)}
              >
                {sortOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {visibleProducts.length === 0 ? (
            <div className="shop-empty">
              <PackageSearch size={46} />
              <h3>No gadgets match your search</h3>
              <p>Try a different word or category.</p>
              <button onClick={clearFilters}>Show all products</button>
            </div>
          ) : (
            <div className="product-grid shop-product-grid">
              {visibleProducts.map((product) => (
                <article className="product-card" key={product.id}>
                  <div
                    className={`product-image product-image-${product.color}`}
                  >
                    {product.badge && (
                      <span
                        className={`product-badge badge-${product.badgeColor}`}
                      >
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
                          wishlist.includes(product.id)
                            ? "currentColor"
                            : "none"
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

                  <div className="product-info">
                    <span className="shop-product-category">
                      {product.category}
                    </span>

                    {/* CLICK NAME -> PRODUCT PAGE */}
                    <h3>
                      <Link
                        to={`/product/${product.id}`}
                        className="product-link"
                      >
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
          )}
        </div>
      </section>
    </main>
  );
};

export default Shop;
