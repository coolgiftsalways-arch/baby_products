import { useEffect, useState } from "react";
import { BellRing, Mail, MessageCircle, Check, Trash2, Send } from "lucide-react";
import { adminFetch, formatDateTime, money } from "./api";
import "../Admincss/AdminProducts.css";
import "../Admincss/AdminOrders.css";

const SITE = typeof window !== "undefined" ? window.location.origin : "";

// WhatsApp link with the message already typed.
const whatsappLink = (phone, group) =>
  `https://wa.me/91${phone}?text=${encodeURIComponent(
    `Hi! Good news — ${group.name} is back in stock at Mumma's Toddler (${money(group.price)}). Order here: ${SITE}/product/${group.slug}`,
  )}`;

// Admin → Stock alerts: shoppers waiting for out-of-stock products.
const AdminStockAlerts = () => {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState("");

  const load = () =>
    adminFetch("/stock-alerts")
      .then(setData)
      .catch((err) => setError(err.message));

  useEffect(() => {
    load();
  }, []);

  const run = async (key, action, done) => {
    setBusy(key);
    setError("");
    setMessage("");
    try {
      const result = await action();
      if (done || result?.message) setMessage(done || result.message);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy("");
    }
  };

  const markTold = (id) => run(id, () => adminFetch(`/stock-alerts/request/${id}`, { method: "PATCH", body: {} }));
  const remove = (id) => run(id, () => adminFetch(`/stock-alerts/request/${id}`, { method: "DELETE" }), "Request removed.");
  const emailAll = (group) =>
    run(group.productId, () => adminFetch(`/stock-alerts/${group.productId}/notify`, { method: "POST", body: {} }));

  if (!data) return <div className="gad-products-page"><p>{error || "Loading…"}</p></div>;

  return (
    <div className="gad-products-page">
      <header className="gad-products-header">
        <div>
          <span className="gad-products-eyebrow">MUMMA'S TODDLER / BACK IN STOCK</span>
          <h1>STOCK ALERTS<span>.</span></h1>
          <p>
            Shoppers who tapped “Notify me” on an out-of-stock product. When you add stock in Products, everyone who
            left an email is emailed automatically. Message WhatsApp numbers with one tap, then mark them as told.
          </p>
        </div>
      </header>

      {message && <p className="gad-products-note">{message}</p>}
      {error && <p className="gad-product-form-error">{error}</p>}

      {data.groups.length === 0 ? (
        <section className="gad-products-panel">
          <p style={{ display: "flex", alignItems: "center", gap: 10, margin: 0 }}>
            <BellRing size={18} /> Nobody is waiting right now.
          </p>
        </section>
      ) : (
        data.groups.map((group) => (
          <section className="gad-products-panel" key={group.productId}>
            <div className="gad-products-panel-heading">
              <div>
                <span className="gad-products-eyebrow">
                  {group.requests.length} WAITING · {group.deleted ? "PRODUCT DELETED" : group.stock > 0 ? `${group.stock} IN STOCK` : "OUT OF STOCK"}
                </span>
                <h2>{group.name}</h2>
              </div>
              {group.stock > 0 && group.requests.some((r) => r.email) && (
                <button type="button" className="gad-products-add" disabled={busy === group.productId} onClick={() => emailAll(group)}>
                  <Send size={16} /> {busy === group.productId ? "SENDING…" : "EMAIL EVERYONE NOW"}
                </button>
              )}
            </div>

            <div style={{ display: "grid", gap: 8 }}>
              {group.requests.map((request) => (
                <div
                  key={request.id}
                  style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 12, padding: "10px 12px", borderRadius: 10, border: "1px solid rgba(127,127,127,.3)" }}
                >
                  <div style={{ flex: 1, minWidth: 200 }}>
                    {request.email && (
                      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        <Mail size={15} /> {request.email}
                      </div>
                    )}
                    {request.phone && (
                      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        <MessageCircle size={15} /> +91 {request.phone}
                      </div>
                    )}
                    <small style={{ opacity: 0.65 }}>Asked {formatDateTime(request.createdAt)}</small>
                  </div>
                  {request.phone && group.stock > 0 && (
                    <a className="gad-products-add" href={whatsappLink(request.phone, group)} target="_blank" rel="noreferrer">
                      <MessageCircle size={15} /> WHATSAPP
                    </a>
                  )}
                  <button type="button" className="gad-orders-export" disabled={busy === request.id} onClick={() => markTold(request.id)}>
                    <Check size={15} /> MARK AS TOLD
                  </button>
                  <button type="button" className="gad-orders-export" disabled={busy === request.id} onClick={() => remove(request.id)} aria-label="Remove">
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>
          </section>
        ))
      )}
    </div>
  );
};

export default AdminStockAlerts;
