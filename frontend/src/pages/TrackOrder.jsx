import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ChevronRight,
  Search,
  PackageCheck,
  Package,
  Truck,
  MapPin,
  Home as HomeIcon,
  Check,
  Headphones,
  AlertCircle,
} from "lucide-react";

import "../Style/TrackOrder.css";

import { api } from "../shopApi";

const formatPrice = (price) => `₹${Number(price || 0).toLocaleString("en-IN")}`;

const orderSteps = [
  { key: "placed", label: "Order Placed", icon: PackageCheck },
  { key: "packed", label: "Packed", icon: Package },
  { key: "shipped", label: "Shipped", icon: Truck },
  { key: "out", label: "Out for Delivery", icon: MapPin },
  { key: "delivered", label: "Delivered", icon: HomeIcon },
];

// Order status from the server -> step on the progress bar.
const STEP_FOR_STATUS = {
  pending: 0,
  processing: 1,
  shipped: 2,
  out_for_delivery: 3,
  delivered: 4,
};

const formatDate = (value, withTime = false) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: withTime ? undefined : "numeric",
    ...(withTime && { hour: "numeric", minute: "2-digit" }),
    timeZone: "Asia/Kolkata",
  });
};

const expectedText = (estimate) => {
  if (!estimate?.to) return "We'll update this soon";
  const from = formatDate(estimate.from);
  const to = formatDate(estimate.to);
  return from && from !== to ? `${from} – ${to}` : to;
};

const TrackOrder = () => {
  const [orderId, setOrderId] = useState("");
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();

    const cleanId = orderId.trim().toUpperCase().replace(/^#/, "").replace(/\s+/g, "");

    if (cleanId.length < 6) {
      setOrder(null);
      setError("Please enter your order number exactly as shown in your confirmation email, for example BBG-7K3M9QX2.");
      return;
    }

    setError("");
    setLoading(true);
    try {
      const data = await api(`/orders/${encodeURIComponent(cleanId)}/tracking`);
      setOrder(data.order);
    } catch (err) {
      setOrder(null);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const cancelled = order?.status === "cancelled";
  const currentStep = order ? (STEP_FOR_STATUS[order.status] ?? 0) : 0;
  // Courier scans first (newest first), otherwise our own order updates.
  const history = order
    ? (order.courierEvents?.length ? order.courierEvents : order.timeline || []).filter((entry) => entry.message)
    : [];

  return (
    <main className="track-page">
      {/* BANNER */}
      <section className="track-banner">
        <div className="track-banner-inner">
          <nav className="track-breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <ChevronRight size={14} />
            <span>Track Order</span>
          </nav>

          <h1>Track Your Order 📦</h1>
          <p>
            Enter your order number to see where your parcel is.
          </p>
        </div>
      </section>

      {/* FORM */}
      <section className="track-form-wrap">
        <form className="track-form" onSubmit={handleSubmit}>
          <label>
            Order Number
            <input
              type="text"
              placeholder="e.g. BBG-7K3M9QX2"
              autoComplete="off"
              value={orderId}
              onChange={(event) => setOrderId(event.target.value)}
            />
          </label>


          <button type="submit" disabled={loading}>
            <Search size={18} /> {loading ? "Checking…" : "Track Order"}
          </button>
        </form>

        <p className="track-hint">
          You can find your order number (it starts with BBG-) in your order confirmation email or WhatsApp message.
        </p>

        {error && (
          <div className="track-error">
            <AlertCircle size={18} /> {error}
          </div>
        )}
      </section>

      {/* RESULT */}
      {order && (
        <section className="track-result">
          <div className="track-summary">
            <div>
              <span>Order Number</span>
              <strong>{order.orderNumber}</strong>
            </div>
            <div>
              <span>Placed On</span>
              <strong>{formatDate(order.placedAt)}</strong>
            </div>
            <div>
              <span>{order.status === "delivered" ? "Delivered On" : "Expected Delivery"}</span>
              <strong>
                {order.status === "delivered"
                  ? formatDate(order.tracking?.deliveredAt) || "Delivered"
                  : cancelled
                    ? "—"
                    : expectedText(order.estimatedDelivery)}
              </strong>
            </div>
            {order.tracking?.courier && (
              <div>
                <span>Courier</span>
                <strong>{order.tracking.courier}</strong>
              </div>
            )}
            <span className="track-status">{order.statusLabel}</span>
          </div>

          {/* PROGRESS */}
          {!cancelled && (
            <div className="track-progress">
              {orderSteps.map((step, index) => {
                const Icon = step.icon;
                const state =
                  index < currentStep || order.status === "delivered"
                    ? "done"
                    : index === currentStep
                      ? "current"
                      : "upcoming";

                return (
                  <div className={`track-step ${state}`} key={step.key}>
                    <div className="track-step-icon">
                      {state === "done" ? <Check size={20} /> : <Icon size={20} />}
                    </div>
                    <span>{step.label}</span>
                  </div>
                );
              })}
            </div>
          )}

          <div className="track-details">
            {/* HISTORY */}
            <div className="track-card">
              <h2>Shipment Updates</h2>
              {history.length ? (
                <ul className="track-history">
                  {history.map((entry, index) => (
                    <li key={`${entry.date}-${index}`}>
                      <strong>
                        {entry.message}
                        {entry.location ? ` — ${entry.location}` : ""}
                      </strong>
                      <span>{formatDate(entry.date, true)}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p>No updates yet. We'll update this as soon as your parcel moves.</p>
              )}
              {order.tracking?.awb && (
                <p className="track-awb">
                  Tracking No: <strong>{order.tracking.awb}</strong>
                  {order.tracking.trackingUrl && (
                    <>
                      {" "}
                      <a href={order.tracking.trackingUrl} target="_blank" rel="noopener noreferrer">
                        Track on courier website
                      </a>
                    </>
                  )}
                </p>
              )}
            </div>

            {/* ITEMS */}
            <div className="track-card">
              <h2>Items in this Order</h2>
              {order.items.map((item, index) => (
                <div className="track-item" key={`${item.slug}-${index}`}>
                  <div className={`track-item-icon product-image-${item.color || "cream"}`}>
                    {item.image ? <img src={item.image} alt="" /> : <Package size={20} />}
                  </div>
                  <div className="track-item-info">
                    <strong>{item.name}</strong>
                    <span>Qty: {item.quantity}</span>
                  </div>
                  <strong>{formatPrice(item.price * item.quantity)}</strong>
                </div>
              ))}

              <div className="track-total">
                <span>Order Total</span>
                <strong>{formatPrice(order.total)}</strong>
              </div>

              {order.payment?.label && (
                <div className="track-address">
                  <span>{order.payment.label}</span>
                </div>
              )}

              <div className="track-address">
                <MapPin size={18} />
                <span>{order.shipTo}</span>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* HELP */}
      <section className="track-help">
        <Headphones size={28} />
        <div>
          <strong>Need help with your order?</strong>
          <span>
            Our support team is happy to help with any delivery issue.
          </span>
        </div>
        <Link to="/contact">Contact Support</Link>
      </section>
    </main>
  );
};

export default TrackOrder;
