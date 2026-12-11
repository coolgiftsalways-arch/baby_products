import { Link } from "react-router-dom";
import { Heart, ShoppingCart, Star, Check, BellRing } from "lucide-react";
import { formatPrice } from "../data/products";

// The product picture on a card: video (plays muted), photo, or emoji.
export function ProductMedia({ product, className = "" }) {
  if (product.videos?.[0]) {
    return (
      <video
        className={`product-media ${className}`}
        src={product.videos[0]}
        poster={product.images?.[0] || undefined}
        muted
        loop
        autoPlay
        playsInline
        preload="metadata"
      />
    );
  }
  if (product.images?.[0]) {
    return <img className={`product-media ${className}`} src={product.images[0]} alt={product.name} loading="lazy" />;
  }
  return product.icon;
}

// One product card (Home and Shop). Out-of-stock products link to their page,
// where shoppers can ask to be told when it is back.
export default function ProductCard({ product, wishlisted, onWishlist, added, onAdd, onBuy, showCategory }) {
  const hasMedia = Boolean(product.videos?.[0] || product.images?.[0]);

  return (
    <article className={`product-card ${product.inStock ? "" : "sold-out"}`}>
      <div className={`product-image product-image-${product.color} ${hasMedia ? "has-media" : ""}`}>
        {!product.inStock ? (
          <span className="product-badge badge-soldout">Out of stock</span>
        ) : product.isKit ? (
          <span className="product-badge badge-kit">🎁 Kit</span>
        ) : (
          product.badge && <span className={`product-badge badge-${product.badgeColor}`}>{product.badge}</span>
        )}

        <button
          className={`wishlist-button ${wishlisted ? "wishlisted" : ""}`}
          onClick={() => onWishlist(product.id)}
          aria-label="Add to wishlist"
        >
          <Heart size={21} fill={wishlisted ? "currentColor" : "none"} />
        </button>

        <Link to={`/product/${product.slug}`} className="product-emoji product-link" aria-label={product.name}>
          <ProductMedia product={product} />
        </Link>
      </div>

      <div className="product-info">
        {showCategory && <span className="shop-product-category">{product.category}</span>}

        <h3>
          <Link to={`/product/${product.slug}`} className="product-link">
            {product.name}
          </Link>
        </h3>

        {product.rating > 0 && (
          <div className="product-rating">
            <Star size={16} fill="#FFBD00" stroke="#FFBD00" />
            <strong>{product.rating}</strong>
            {product.reviews && <span>({product.reviews})</span>}
          </div>
        )}

        <div className="product-price">
          <strong>{formatPrice(product.price)}</strong>
          {product.oldPrice > 0 && <del>{formatPrice(product.oldPrice)}</del>}
        </div>

        {product.discount && <span className="discount-label">{product.discount}</span>}

        <div className="product-actions">
          {product.inStock ? (
            <>
              <button
                className={`add-cart-button ${added ? "added" : ""}`}
                onClick={(event) => onAdd(product, event.currentTarget)}
              >
                {added ? (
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

              <button className="buy-now-button" onClick={() => onBuy(product)}>
                Buy Now
              </button>
            </>
          ) : (
            <Link to={`/product/${product.slug}#notify`} className="add-cart-button notify-button">
              <BellRing size={16} />
              Notify me
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
