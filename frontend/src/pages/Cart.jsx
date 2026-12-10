import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Baby,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingCart,
  Trash2,
  Truck,
} from "lucide-react";

import {
  CART_EVENT,
  api,
  cartToApiItems,
  clearCart,
  formatPrice,
  getCart,
  imageUrl,
  removeFromCart,
  setQuantity,
} from "../shopApi";
import "../Style/Checkout.css";

const Cart = () => {
  const navigate = useNavigate();
  const [cart, setCart] = useState(getCart);
  const [quote, setQuote] = useState(null);
  const [error, setError] = useState("");

  // Keep in step with other tabs and with the navbar.
  useEffect(() => {
    const update = () => setCart(getCart());
    window.addEventListener(CART_EVENT, update);
    window.addEventListener("storage", update);
    return () => {
      window.removeEventListener(CART_EVENT, update);
      window.removeEventListener("storage", update);
    };
  }, []);

  // Live prices and stock from the server.
  const items = useMemo(() => cartToApiItems(cart), [cart]);
  useEffect(() => {
    if (!items.length) return undefined;
    let alive = true;
    api("/orders/quote", { body: { items } })
      .then((data) => {
        if (!alive) return;
        setQuote(data);
        setError("");
      })
      .catch((err) => alive && setError(err.message));
    return () => {
      alive = false;
    };
  }, [items]);

  const live = (slug) => quote?.items?.find((item) => item.slug === slug);
  const itemCount = cart.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0);
  const subtotal = quote?.subtotal ?? cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shippingFee = quote?.options?.cod?.shippingFee ?? 0;
  const upi = quote?.options?.upi;

  if (!cart.length) {
    return (
      <main className="co-page">
        <section className="co-empty">
          <div className="co-empty-icon">
            <ShoppingCart size={46} />
          </div>
          <h1>Your cart is empty</h1>
          <p>Looks like you haven't added anything yet. Let's find something lovely for your little one.</p>
          <Link to="/" className="co-primary-button">
            Continue Shopping <ArrowRight size={18} />
          </Link>
        </section>
      </main>
    );
  }

  return (
    <main className="co-page">
      <nav className="co-breadcrumb">
        <Link to="/">Home</Link>
        <span>›</span>
        <strong>Cart</strong>
      </nav>

      <header className="co-heading">
        <div>
          <h1>My Cart</h1>
          <span className="heading-underline" />
        </div>
        <p>
          {itemCount} {itemCount === 1 ? "item" : "items"} in your cart
        </p>
      </header>

      <div className="co-layout">
        <section className="co-card cart-items">
          {quote?.problems?.map((problem, index) => (
            <p className="co-alert" key={index}>
              {problem.message}
            </p>
          ))}

          {cart.map((item) => {
            const info = live(item.slug);
            const price = info?.price ?? item.price;
            const max = info?.maxQuantity ?? 10;
            const image = info?.image ? imageUrl(info.image) : "";

            return (
              <article className="cart-item" key={item.slug}>
                <div className={`cart-item-image product-image-${item.color || "cream"}`}>
                  {image ? (
                    <img src={image} alt={item.name} />
                  ) : item.icon ? (
                    <span>{item.icon}</span>
                  ) : (
                    <Baby size={38} />
                  )}
                </div>

                <div className="cart-item-info">
                  <h3>{info?.name || item.name}</h3>
                  <div className="cart-item-price">
                    <strong>{formatPrice(price)}</strong>
                    {info?.compareAtPrice > 0 && <del>{formatPrice(info.compareAtPrice)}</del>}
                  </div>
                  {info && info.stock <= 5 && info.stock > 0 && (
                    <small className="cart-item-stock">Only {info.stock} left</small>
                  )}
                </div>

                <div className="cart-quantity" aria-label={`Quantity of ${item.name}`}>
                  <button
                    type="button"
                    onClick={() => setQuantity(item.slug, item.quantity - 1)}
                    disabled={item.quantity <= 1}
                    aria-label="Decrease quantity"
                  >
                    <Minus size={15} />
                  </button>
                  <span>{item.quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity(item.slug, item.quantity + 1)}
                    disabled={item.quantity >= max}
                    aria-label="Increase quantity"
                  >
                    <Plus size={15} />
                  </button>
                </div>

                <strong className="cart-item-total">{formatPrice(price * item.quantity)}</strong>

                <button
                  type="button"
                  className="cart-item-remove"
                  onClick={() => removeFromCart(item.slug)}
                  aria-label={`Remove ${item.name}`}
                >
                  <Trash2 size={18} />
                </button>
              </article>
            );
          })}

          <div className="cart-items-footer">
            <Link to="/" className="co-link">
              ← Continue shopping
            </Link>
            <button type="button" className="co-link danger" onClick={clearCart}>
              Clear cart
            </button>
          </div>
        </section>

        <aside className="co-card co-summary">
          <h2>Order Summary</h2>

          {error && <p className="co-alert">{error}</p>}

          <div className="summary-row">
            <span>Subtotal</span>
            <strong>{formatPrice(subtotal)}</strong>
          </div>
          <div className="summary-row">
            <span>Shipping</span>
            <strong className="summary-free">{shippingFee ? formatPrice(shippingFee) : "FREE"}</strong>
          </div>
          <div className="summary-divider" />
          <div className="summary-total">
            <span>Total</span>
            <strong>{formatPrice(subtotal + shippingFee)}</strong>
          </div>

          {upi?.enabled && upi.discountPercent > 0 && (
            <p className="summary-offer">
              🎉 Pay online with UPI and save an extra <b>{upi.discountPercent}%</b> — just{" "}
              <b>{formatPrice(upi.total)}</b>
            </p>
          )}

          <button
            type="button"
            className="co-primary-button wide"
            onClick={() => navigate("/checkout")}
            disabled={!quote || !quote.items?.length}
          >
            Proceed to Checkout <ArrowRight size={18} />
          </button>

          <ul className="co-trust">
            <li>
              <ShieldCheck size={17} /> Secure payments with Razorpay
            </li>
            <li>
              <Truck size={17} /> Pan India delivery · Cash on Delivery available
            </li>
          </ul>
        </aside>
      </div>
    </main>
  );
};

export default Cart;
