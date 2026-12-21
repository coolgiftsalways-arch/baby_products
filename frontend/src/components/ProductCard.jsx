import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { Heart, ShoppingCart, Star, Check, BellRing, Play, Pause, Zap } from "lucide-react";

import { formatPrice } from "../data/products";
import { useStoreConfig } from "../storeConfig";
import { priceOptions } from "../utils/pricing";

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
        autoPlay
        playsInline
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

// Card video: plays by itself (muted, looping) while it is on screen and
// pauses when scrolled away, like the Gadgets shop. The round button pauses
// or plays it; a video the shopper paused stays paused. If the video file
// can't be loaded, the card falls back to the product photo.
function CardVideo({ product }) {
  const videoRef = useRef(null);
  const pausedByUser = useRef(false);
  const onScreen = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return undefined;

    // Browsers only autoplay videos that are muted. React sets "muted" as a
    // property but not as an attribute, which some browsers check, so set both.
    video.defaultMuted = true;
    video.muted = true;
    video.setAttribute("muted", "");
    video.setAttribute("playsinline", "");

    const tryPlay = () => {
      if (!onScreen.current || pausedByUser.current) return;
      const attempt = video.play();
      if (attempt?.catch) attempt.catch(() => {});
    };

    // Starts the video once enough of it has loaded (play() before that can fail).
    video.addEventListener("canplay", tryPlay);

    if (!("IntersectionObserver" in window)) {
      onScreen.current = true;
      tryPlay();
      return () => video.removeEventListener("canplay", tryPlay);
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        onScreen.current = entry.isIntersecting;
        if (entry.isIntersecting) tryPlay();
        else video.pause();
      },
      { threshold: 0.25 },
    );
    observer.observe(video);
    return () => {
      observer.disconnect();
      video.removeEventListener("canplay", tryPlay);
    };
  }, []);

  const toggle = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      pausedByUser.current = false;
      video.play().catch(() => {});
    } else {
      pausedByUser.current = true;
      video.pause();
    }
  };

  if (failed) {
    return (
      <Link to={`/product/${product.slug}`} className="product-emoji product-link" aria-label={product.name}>
        <ProductMedia product={{ ...product, videos: [] }} />
      </Link>
    );
  }

  return (
    <>
      <Link to={`/product/${product.slug}`} className="product-emoji product-link" aria-label={product.name}>
        <video
          ref={videoRef}
          className="product-media product-video"
          src={product.videos[0]}
          poster={product.images?.[0] || undefined}
          muted
          loop
          autoPlay
          playsInline
          preload="metadata"
          disablePictureInPicture
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onError={() => {
            console.warn(`Product video could not be loaded: ${product.videos[0]}`);
            setFailed(true);
          }}
        />
      </Link>
      <button
        type="button"
        className="card-video-control"
        onClick={toggle}
        aria-label={playing ? "Pause video" : "Play video"}
      >
        {playing ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" />}
      </button>
    </>
  );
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
  const navigate = useNavigate();

  // A tap anywhere on the card opens the product page. Buttons and links
  // keep their own job, and a finger that moved (scrolling) doesn't count.
  const press = useRef(null);
  const onPointerDown = (event) => {
    press.current = { x: event.clientX, y: event.clientY };
  };
  const openProduct = (event) => {
    if (event.defaultPrevented || event.target.closest("a, button, input, select, textarea, label")) return;
    if (window.getSelection?.()?.toString()) return; // selecting text, not tapping
    const start = press.current;
    press.current = null;
    if (start && Math.hypot(event.clientX - start.x, event.clientY - start.y) > 10) return;
    navigate(`/product/${product.slug}`);
  };
  const prices = priceOptions(product, useStoreConfig());
  const { upi, cod } = prices;

  const hasMedia = Boolean(product.videos?.[0] || product.images?.[0]);

  return (
    <article
      className={`product-card card-clickable ${product.inStock ? "" : "sold-out"}`}
      onPointerDown={onPointerDown}
      onClick={openProduct}
    >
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

        {/* DISCOUNT / STATUS PILL */}

        {!product.inStock ? (
          <span className="card-media-pill pill-soldout">Out of stock</span>
        ) : product.isKit ? (
          <span className="card-media-pill pill-kit">🎁 Kit</span>
        ) : (
          prices.bestSave.percent > 0 && (
            <span className="card-media-pill">
              <Zap size={12} fill="currentColor" />
              {upi && upi.save.percent > (cod?.save.percent ?? product.discountPercent) ? "UP TO " : ""}
              {prices.bestSave.percent}% OFF
            </span>
          )
        )}

        <div className="product-media-container">
          {hasVideo ? (
            <CardVideo product={product} />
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

        {upi ? (
          // UPI price up front, what they save, and the Cash on Delivery price.
          <div className="card-prices">
            <div className="product-price">
              <strong>{formatPrice(upi.price)}</strong>
              <span className="card-pay-chip">with UPI</span>
            </div>
            {prices.mrp > upi.price && (
              <div className="card-mrp">
                MRP <del>{formatPrice(prices.mrp)}</del>
              </div>
            )}
            {upi.save.amount > 0 && (
              <div className="card-save">
                You save {formatPrice(upi.save.amount)} ({upi.save.percent}%)
              </div>
            )}
            {cod && (
              <div className="card-cod">
                Cash on Delivery: <b>{formatPrice(cod.price)}</b>
              </div>
            )}
          </div>
        ) : (
          <>
            <div className="product-price">
              <strong>{formatPrice(product.price)}</strong>
              {product.oldPrice > 0 && <del>{formatPrice(product.oldPrice)}</del>}
            </div>
            {product.discount && (
              <span className="discount-label">{product.discount}</span>
            )}
          </>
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
