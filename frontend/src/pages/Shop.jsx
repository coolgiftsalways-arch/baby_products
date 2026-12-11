import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Search, ChevronRight, PackageSearch } from "lucide-react";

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
  const activeCategory = searchParams.get("kits") ? KITS : searchParams.get("category") || "All";
  const activeAge = searchParams.get("age") || "";
  const ageLabel = ageGroups.find((age) => age.value === activeAge)?.label;

  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("featured");

  const [wishlist, setWishlist] = useState([]);
  const [addedProducts, setAddedProducts] = useState([]);

  // Category and age filters live in the address, so they can be shared.
  const setFilters = ({ category = activeCategory, age = activeAge }) => {
    const params = {};
    if (category === KITS) params.kits = "1";
    else if (category !== "All") params.category = category;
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
      if (activeCategory !== "All" && activeCategory !== KITS && product.category !== activeCategory) {
        return false;
      }
      if (activeAge && !product.ageGroups.includes(activeAge)) return false;
      if (term && !product.name.toLowerCase().includes(term)) {
        return false;
      }
      return true;
    });

    const sorted = [...filtered];
    if (sortBy === "price-low") sorted.sort((a, b) => a.price - b.price);
    if (sortBy === "price-high") sorted.sort((a, b) => b.price - a.price);
    if (sortBy === "rating") sorted.sort((a, b) => b.rating - a.rating);
    if (sortBy === "discount") sorted.sort((a, b) => b.discountPercent - a.discountPercent);
    if (sortBy === "newest") sorted.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
    // Out-of-stock products go last.
    sorted.sort((a, b) => b.inStock - a.inStock);
    return sorted;
  })();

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
            {ageLabel && (
              <>
                <ChevronRight size={14} />
                <span>{ageLabel}</span>
              </>
            )}
          </nav>

          <h1>
            {activeCategory === "All"
              ? ageLabel
                ? `For ${ageLabel}`
                : "Shop All Baby Gadgets"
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
        {[{ name: "All", icon: "✨" }, ...categories, ...(products.some((p) => p.isKit) ? [{ name: KITS, icon: "🎁" }] : [])].map((category) => (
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

      {/* SHOP BY AGE */}
      <section className="shop-ages">
        <span className="shop-ages-label">Shop by age</span>
        {[{ value: "", label: "All ages", icon: "🍼" }, ...ageGroups].map((age) => (
          <button
            key={age.value || "all"}
            className={`shop-category-pill shop-age-pill ${activeAge === age.value ? "active" : ""}`}
            onClick={() => setAge(age.value)}
          >
            <span>{age.icon}</span>
            {age.label}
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

          {loading ? (
            <div className="shop-empty">
              <p>Loading products…</p>
            </div>
          ) : visibleProducts.length === 0 ? (
            <div className="shop-empty">
              <PackageSearch size={46} />
              <h3>No gadgets match your search</h3>
              <p>Try a different word or category.</p>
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
    </main>
  );
};

export default Shop;
