import { Link } from "react-router-dom";

import { Heart, ShoppingCart, Star, Check, BellRing } from "lucide-react";

import { formatPrice } from "../data/products";

// ======================================
// PRODUCT MEDIA
// ======================================

export function ProductMedia({ product, className = "" }) {
  if (product.videos?.[0]) {
    return (
      <video
        className={`product-media product-video ${className}`}
        src={product.videos[0]}
        poster={product.images?.[0] || undefined}
        muted
        loop
        playsInline
        controls
        preload="metadata"
        controlsList="nodownload"
      />
    );
  }

  if (product.images?.[0]) {
    return (
      <img
        className={`product-media product-photo ${className}`}
        src={product.images[0]}
        alt={product.name}
        loading="lazy"
      />
    );
  }

  return <div className="product-fallback">{product.icon}</div>;
}

// ======================================
// PRODUCT CARD
// ======================================

export default function ProductCard({
  product,
  wishlisted,
  onWishlist,
  added,
  onAdd,
  onBuy,
  showCategory,
}) {
  const hasVideo = Boolean(product.videos?.[0]);

  const hasMedia = Boolean(product.videos?.[0] || product.images?.[0]);

  return (
    <article className={`product-card ${product.inStock ? "" : "sold-out"}`}>
      {/* PRODUCT MEDIA */}

      <div
        className={`product-image product-image-${product.color} ${
          hasMedia ? "has-media" : ""
        }`}
      >
        {/* WISHLIST */}

        <button
          type="button"
          className={`wishlist-button ${wishlisted ? "wishlisted" : ""}`}
          onClick={() => onWishlist(product.id)}
          aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
        >
          <Heart size={21} fill={wishlisted ? "currentColor" : "none"} />
        </button>

        {/* VIDEO OR IMAGE */}

        <div className="product-media-container">
          {hasVideo ? (
            <ProductMedia product={product} />
          ) : (
            <Link
              to={`/product/${product.slug}`}
              className="product-emoji product-link"
              aria-label={product.name}
            >
              <ProductMedia product={product} />
            </Link>
          )}
        </div>
      </div>

      {/* PRODUCT INFORMATION */}

      <div className="product-info">
        {showCategory && (
          <span className="shop-product-category">{product.category}</span>
        )}

        {/* NAME */}

        <h3>
          <Link to={`/product/${product.slug}`} className="product-link">
            {product.name}
          </Link>
        </h3>

        {/* RATING */}

        {product.rating > 0 && (
          <div className="product-rating">
            <Star size={17} fill="#FFB800" stroke="#FFB800" />
            <strong>{product.rating}</strong>
            {product.reviews && <span>({product.reviews})</span>}
          </div>
        )}

        {/* PRICE */}

        <div className="product-price">
          <strong>{formatPrice(product.price)}</strong>
          {product.oldPrice > 0 && <del>{formatPrice(product.oldPrice)}</del>}
        </div>

        {/* DISCOUNT */}

        {product.discount && (
          <span className="discount-label">{product.discount}</span>
        )}

        {/* ACTION BUTTONS */}

        <div className="product-actions">
          {product.inStock ? (
            <>
              <button
                type="button"
                className={`add-cart-button ${added ? "added" : ""}`}
                onClick={(event) => onAdd(product, event.currentTarget)}
              >
                {added ? (
                  <>
                    <Check size={17} />
                    Added
                  </>
                ) : (
                  <>
                    <ShoppingCart size={17} />
                    Add to Cart
                  </>
                )}
              </button>

              <button
                type="button"
                className="buy-now-button"
                onClick={() => onBuy(product)}
              >
                Buy Now
              </button>
            </>
          ) : (
            <Link
              to={`/product/${product.slug}#notify`}
              className="add-cart-button notify-button"
            >
              <BellRing size={17} />
              Notify Me
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
