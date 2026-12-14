import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  Search,
  ChevronRight,
  PackageSearch,
  Sparkles,
  SlidersHorizontal,
} from "lucide-react";

import "../Style/Home.css";
import "../Style/Shop.css";
import "../Style/Catalogue.css";

import ProductCard from "../components/ProductCard";
import { ageGroups, categories } from "../data/products";
import { addToCart } from "../utils/cart";
import { useCatalogue } from "../useCatalogue";

const sortOptions = [
  { value: "featured", label: "Featured" },
  { value: "price-low", label: "Price: Low to High" },
  { value: "price-high", label: "Price: High to Low" },
  { value: "rating", label: "Top Rated" },
  { value: "discount", label: "Biggest Discount" },
  { value: "newest", label: "Newest" },
];

const KITS = "Kits & Combos";

const Shop = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const { products, loading } = useCatalogue();

  const activeCategory = searchParams.get("kits")
    ? KITS
    : searchParams.get("category") || "All";

  const activeAge = searchParams.get("age") || "";
  const ageLabel = ageGroups.find((age) => age.value === activeAge)?.label;

  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("featured");
  const [wishlist, setWishlist] = useState([]);
  const [addedProducts, setAddedProducts] = useState([]);

  const setFilters = ({ category = activeCategory, age = activeAge }) => {
    const params = {};

    if (category === KITS) {
      params.kits = "1";
    } else if (category !== "All") {
      params.category = category;
    }

    if (age) params.age = age;

    setSearchParams(params);
  };

  const setCategory = (name) => setFilters({ category: name });
  const setAge = (age) => setFilters({ age });

  const clearFilters = () => {
    setSearchParams({});
    setSearch("");
    setSortBy("featured");
  };

  const visibleProducts = (() => {
    const term = search.trim().toLowerCase();

    const filtered = products.filter((product) => {
      if (activeCategory === KITS && !product.isKit) return false;

      if (
        activeCategory !== "All" &&
        activeCategory !== KITS &&
        product.category !== activeCategory
      ) {
        return false;
      }

      if (activeAge && !(product.ageGroups || []).includes(activeAge)) {
        return false;
      }

      if (term && !product.name.toLowerCase().includes(term)) {
        return false;
      }

      return true;
    });

    const sorted = [...filtered];

    if (sortBy === "price-low") {
      sorted.sort((a, b) => a.price - b.price);
    }

    if (sortBy === "price-high") {
      sorted.sort((a, b) => b.price - a.price);
    }

    if (sortBy === "rating") {
      sorted.sort((a, b) => b.rating - a.rating);
    }

    if (sortBy === "discount") {
      sorted.sort((a, b) => b.discountPercent - a.discountPercent);
    }

    if (sortBy === "newest") {
      sorted.sort((a, b) =>
        String(b.createdAt).localeCompare(String(a.createdAt)),
      );
    }

    sorted.sort((a, b) => Number(b.inStock) - Number(a.inStock));

    return sorted;
  })();

  const toggleWishlist = (id) => {
    setWishlist((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id],
    );
  };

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

  // Only categories that have products (an empty category is a dead end).
  const usedCategories = new Set(products.map((product) => product.category));
  const categoryList = [
    { name: "All", icon: "✨" },
    ...categories.filter((category) => !products.length || usedCategories.has(category.name)),
    ...(products.some((product) => product.category === "Other") ? [{ name: "Other", icon: "🎁" }] : []),
    ...(products.some((product) => product.isKit)
      ? [{ name: KITS, icon: "🎁" }]
      : []),
  ];

  return (
    <main className="shop-page">
      {/* HERO BANNER */}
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

            {ageLabel && (
              <>
                <ChevronRight size={14} />
                <span>{ageLabel}</span>
              </>
            )}
          </nav>

          <div className="shop-hero-content">
            <div className="shop-hero-copy">
              <span className="shop-eyebrow">
                <Sparkles size={15} />
                LITTLE THINGS, BIG HAPPINESS
              </span>

              <h1>
                {activeCategory === "All"
                  ? ageLabel
                    ? `Lovely Finds for ${ageLabel}`
                    : "Shop Baby Gadgets"
                  : activeCategory}
              </h1>

              <p>
                Discover smart, playful and parent-approved essentials made to
                make every little moment special.
              </p>

              <div className="shop-trust-points">
                <span>♡ Parent approved</span>
                <span>✦ Carefully selected</span>
                <span>✓ Delivered across India</span>
              </div>

              <label className="shop-search">
                <Search size={20} />

                <input
                  type="search"
                  placeholder="Search toys, monitors, warmers..."
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />

                {search && (
                  <button
                    type="button"
                    className="shop-search-clear"
                    onClick={() => setSearch("")}
                    aria-label="Clear search"
                  >
                    ×
                  </button>
                )}
              </label>
            </div>

            <div className="shop-hero-decoration" aria-hidden="true">
              <div className="shop-hero-circle">
                <span className="shop-hero-sparkle sparkle-one">✦</span>
                <span className="shop-hero-sparkle sparkle-two">✧</span>
                <span className="shop-hero-cloud">☁</span>
                <div className="shop-hero-toy">🧸</div>
                <span className="shop-hero-heart">♡</span>
              </div>

              <span className="shop-floating-label">
                Made for little explorers
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="shop-categories-section">
        <div className="shop-section-heading">
          <div>
            <span className="shop-small-label">EXPLORE OUR COLLECTION</span>
            <h2>Find their little favourite</h2>
          </div>
        </div>

        <div className="shop-categories">
          {categoryList.map((category) => (
            <button
              key={category.name}
              className={`shop-category-pill ${
                activeCategory === category.name ? "active" : ""
              }`}
              onClick={() => setCategory(category.name)}
            >
              <span className="shop-category-icon">{category.icon}</span>
              {category.name}
            </button>
          ))}
        </div>
      </section>

      {/* SHOP BY AGE */}
      <section className="shop-ages">
        <span className="shop-ages-label">Shop by age</span>

        <div className="shop-age-options">
          {[{ value: "", label: "All ages", icon: "🍼" }, ...ageGroups].map(
            (age) => (
              <button
                key={age.value || "all"}
                className={`shop-category-pill shop-age-pill ${
                  activeAge === age.value ? "active" : ""
                }`}
                onClick={() => setAge(age.value)}
              >
                <span>{age.icon}</span>
                {age.label}
              </button>
            ),
          )}
        </div>
      </section>

      {/* PRODUCT LISTING */}
      <section className="shop-layout">
        <div className="shop-results">
          <div className="shop-results-heading">
            <div>
              <span className="shop-small-label">
                THE MUMMA'S TODDLER COLLECTION
              </span>

              <h2>
                {search
                  ? "Search results"
                  : activeCategory === "All"
                    ? "Little favourites"
                    : activeCategory}
              </h2>
            </div>

            <div className="shop-results-count">
              {visibleProducts.length} products
            </div>
          </div>

          <div className="shop-toolbar">
            <p>
              Showing <strong>{visibleProducts.length}</strong> of{" "}
              {products.length} products
            </p>

            <label className="shop-sort">
              <SlidersHorizontal size={17} />
              <span>Sort by</span>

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

          {loading ? (
            <div className="shop-empty">
              <div className="shop-loading-icon">🧸</div>
              <h3>Finding little favourites...</h3>
              <p>Just a moment while we load our collection.</p>
            </div>
          ) : visibleProducts.length === 0 ? (
            <div className="shop-empty">
              <PackageSearch size={48} />

              <h3>No gadgets match your search</h3>
              <p>Try another search term or explore all our products.</p>

              <button onClick={clearFilters}>Show all products</button>
            </div>
          ) : (
            <div className="product-grid shop-product-grid">
              {visibleProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  showCategory
                  wishlisted={wishlist.includes(product.id)}
                  onWishlist={toggleWishlist}
                  added={addedProducts.includes(product.id)}
                  onAdd={handleAddToCart}
                  onBuy={buyNow}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* BOTTOM MESSAGE */}
      <section className="shop-bottom-note">
        <span>♡</span>
        <p>
          Little smiles, big memories. Thank you for shopping with Mumma's Toddler.
        </p>
        <span>♡</span>
      </section>
    </main>
  );
};

export default Shop;
