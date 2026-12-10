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

import { products, formatPrice } from "../data/products";

const orderSteps = [
  { key: "placed", label: "Order Placed", icon: PackageCheck },
  { key: "packed", label: "Packed", icon: Package },
  { key: "shipped", label: "Shipped", icon: Truck },
  { key: "out", label: "Out for Delivery", icon: MapPin },
  { key: "delivered", label: "Delivered", icon: HomeIcon },
];

/*
  DEMO DATA
  There is no backend yet, so any order ID like "BG10234" shows this
  sample order. Replace getOrder() with a real API call later, e.g.
  axios.get(`/api/orders/${orderId}?phone=${phone}`).
*/
const getOrder = (orderId) => ({
  id: orderId,
  placedOn: "8 Dec 2026",
  expectedOn: "12 Dec 2026",
  currentStep: 2,
  courier: "Delhivery",
  trackingNumber: "DLV7845120963",
  address: "Flat 12B, Green Park Society, Andheri West, Mumbai 400058",
  items: [
    { ...products[0], quantity: 1 },
    { ...products[5], quantity: 2 },
  ],
  history: [
    { date: "10 Dec, 09:15 AM", text: "Shipped from Mumbai warehouse" },
    { date: "9 Dec, 06:40 PM", text: "Packed and ready to ship" },
    { date: "8 Dec, 11:20 AM", text: "Order placed and payment confirmed" },
  ],
});

const TrackOrder = () => {
  const [orderId, setOrderId] = useState("");
  const [phone, setPhone] = useState("");
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();

    const cleanId = orderId.trim().toUpperCase();

    if (!/^BG\d{4,}$/.test(cleanId)) {
      setOrder(null);
      setError("Please enter a valid Order ID, for example BG10234.");
      return;
    }

    if (!/^[6-9]\d{9}$/.test(phone.trim())) {
      setOrder(null);
      setError("Please enter the 10-digit mobile number used for the order.");
      return;
    }

    setError("");
    setOrder(getOrder(cleanId));
  };

  const total = order
    ? order.items.reduce((sum, item) => sum + item.price * item.quantity, 0)
    : 0;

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
            Enter your Order ID and mobile number to see where your baby gadgets
            are.
          </p>
        </div>
      </section>

      {/* FORM */}
      <section className="track-form-wrap">
        <form className="track-form" onSubmit={handleSubmit}>
          <label>
            Order ID
            <input
              type="text"
              placeholder="e.g. BG10234"
              value={orderId}
              onChange={(event) => setOrderId(event.target.value)}
            />
          </label>

          <label>
            Mobile Number
            <input
              type="tel"
              placeholder="10-digit mobile number"
              maxLength={10}
              value={phone}
              onChange={(event) =>
                setPhone(event.target.value.replace(/\D/g, ""))
              }
            />
          </label>

          <button type="submit">
            <Search size={18} /> Track Order
          </button>
        </form>

        <p className="track-hint">
          You can find your Order ID in the confirmation SMS or email.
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
              <span>Order ID</span>
              <strong>{order.id}</strong>
            </div>
            <div>
              <span>Placed On</span>
              <strong>{order.placedOn}</strong>
            </div>
            <div>
              <span>Expected Delivery</span>
              <strong>{order.expectedOn}</strong>
            </div>
            <div>
              <span>Courier</span>
              <strong>{order.courier}</strong>
            </div>
            <span className="track-status">
              {orderSteps[order.currentStep].label}
            </span>
          </div>

          {/* PROGRESS */}
          <div className="track-progress">
            {orderSteps.map((step, index) => {
              const Icon = step.icon;
              const state =
                index < order.currentStep
                  ? "done"
                  : index === order.currentStep
                    ? "current"
                    : "upcoming";

              return (
                <div className={`track-step ${state}`} key={step.key}>
                  <div className="track-step-icon">
                    {state === "done" ? (
                      <Check size={20} />
                    ) : (
                      <Icon size={20} />
                    )}
                  </div>
                  <span>{step.label}</span>
                </div>
              );
            })}
          </div>

          <div className="track-details">
            {/* HISTORY */}
            <div className="track-card">
              <h2>Shipment Updates</h2>
              <ul className="track-history">
                {order.history.map((entry) => (
                  <li key={entry.date}>
                    <strong>{entry.text}</strong>
                    <span>{entry.date}</span>
                  </li>
                ))}
              </ul>
              <p className="track-awb">
                Tracking No: <strong>{order.trackingNumber}</strong>
              </p>
            </div>

            {/* ITEMS */}
            <div className="track-card">
              <h2>Items in this Order</h2>
              {order.items.map((item) => (
                <div className="track-item" key={item.id}>
                  <div
                    className={`track-item-icon product-image-${item.color}`}
                  >
                    {item.icon}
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
                <strong>{formatPrice(total)}</strong>
              </div>

              <div className="track-address">
                <MapPin size={18} />
                <span>{order.address}</span>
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
