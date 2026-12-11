import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowRight, Check, MapPin, PackageCheck, Truck, Wallet, X } from "lucide-react";

import { api, clearCart, formatPrice } from "../shopApi";
import "../Style/Checkout.css";

const longDate = (date) =>
  new Date(date).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });

// Meta Pixel: send Purchase once per order (not again on refresh).
function trackPurchase(order) {
  try {
    if (typeof window.fbq !== "function" || !order?.orderNumber) return;
    const key = `fb_purchase_${order.orderNumber}`;
    if (localStorage.getItem(key)) return;
    const items = order.items || [];
    window.fbq(
      "track",
      "Purchase",
      {
        content_ids: items.map((item) => String(item.slug)),
        content_type: "product",
        contents: items.map((item) => ({ id: String(item.slug), quantity: Number(item.quantity) || 1 })),
        num_items: items.reduce((sum, item) => sum + (Number(item.quantity) || 1), 0),
        value: Number(order.total) || 0,
        currency: "INR",
      },
      { eventID: `purchase_${order.orderNumber}` },
    );
    localStorage.setItem(key, "1");
  } catch {
    /* never let tracking break the page */
  }
}

// /order-success?order=…  and  /order-failed?order=…
export default function OrderResult({ success = false }) {
  const [params] = useSearchParams();
  const token = params.get("order");
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(Boolean(token));

  useEffect(() => {
    if (!token) return;
    api(`/orders/${encodeURIComponent(token)}`)
      .then((data) => {
        setOrder(data.order);
        // The order is real (COD placed or payment received): empty the cart.
        if (success && data.order?.placed) {
          clearCart();
          trackPurchase(data.order);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [success, token]);

  if (!success) {
    return (
      <main className="co-page">
        <section className="co-empty">
          <div className="co-empty-icon failed">
            <X size={46} />
          </div>
          <h1>Payment not completed</h1>
          <p>
            No money was taken{order ? ` for order ${order.orderNumber}` : ""}. Your cart is still saved, so you can
            try again or choose Cash on Delivery.
          </p>
          <Link to="/checkout" className="co-primary-button">
            Try Again <ArrowRight size={18} />
          </Link>
        </section>
      </main>
    );
  }

  if (loading) {
    return (
      <main className="co-page">
        <section className="co-empty">
          <div className="co-spinner" />
          <h1>Confirming your order…</h1>
        </section>
      </main>
    );
  }

  if (!order) {
    return (
      <main className="co-page">
        <section className="co-empty">
          <div className="co-empty-icon failed">
            <X size={46} />
          </div>
          <h1>We couldn't find that order</h1>
          <p>If you placed an order, check your email for the confirmation, or contact us on WhatsApp.</p>
          <Link to="/" className="co-primary-button">
            Back to Home <ArrowRight size={18} />
          </Link>
        </section>
      </main>
    );
  }

  const cod = order.payment?.method === "cod";
  const delivery = order.estimatedDelivery;

  return (
    <main className="co-page">
      <section className="co-card order-success">
        <div className="order-success-icon">
          <Check size={44} strokeWidth={3} />
        </div>
        <h1>Thank you, {order.customer?.firstName}!</h1>
        <p className="order-success-lead">
          Your order <strong>{order.orderNumber}</strong> is confirmed.
          {order.customer?.email ? ` We've sent the details to ${order.customer.email}.` : ""}
        </p>

        <div className="order-success-facts">
          <div>
            <Wallet size={20} />
            <span>Payment</span>
            <strong>
              {cod
                ? order.payment.dueOnDelivery > 0
                  ? `${formatPrice(order.payment.dueOnDelivery)} cash on delivery`
                  : "Cash on Delivery"
                : "Paid online"}
            </strong>
          </div>
          <div>
            <MapPin size={20} />
            <span>Delivering to</span>
            <strong>{order.shipTo}</strong>
          </div>
          {delivery && (
            <div>
              <Truck size={20} />
              <span>Expected by</span>
              <strong>
                {longDate(delivery.from)}
                {delivery.to !== delivery.from ? ` – ${longDate(delivery.to)}` : ""}
              </strong>
            </div>
          )}
        </div>

        <div className="summary-products">
          {(order.items || []).map((item, index) => (
            <div className="summary-product" key={index}>
              <div className="summary-product-image product-image-cream">
                <PackageCheck size={22} />
                <b>{item.quantity}</b>
              </div>
              <p>{item.name}</p>
              <strong>{formatPrice(item.lineTotal ?? item.price * item.quantity)}</strong>
            </div>
          ))}
        </div>

        <div className="summary-divider" />
        {order.discount + (order.couponDiscount || 0) > 0 && (
          <div className="summary-row">
            <span>You saved</span>
            <strong className="summary-free">−{formatPrice(order.discount + (order.couponDiscount || 0))}</strong>
          </div>
        )}
        <div className="summary-total">
          <span>Total</span>
          <strong>{formatPrice(order.total)}</strong>
        </div>

        <div className="pay-actions">
          <Link to="/" className="co-primary-button">
            Continue Shopping <ArrowRight size={18} />
          </Link>
        </div>
        <p className="summary-secure">Save your order number {order.orderNumber} to track your parcel.</p>
      </section>
    </main>
  );
}
