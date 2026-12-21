import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { QRCodeCanvas } from "qrcode.react";
import {
  ArrowLeft,
  ArrowRight,
  Baby,
  Banknote,
  ChevronDown,
  Download,
  Gift,
  LockKeyhole,
  RefreshCw,
  ShoppingCart,
  Smartphone,
  TicketPercent,
} from "lucide-react";

import {
  api,
  cartToApiItems,
  deliveryWindow,
  formatPrice,
  getCart,
  getPreferredPayment,
  imageUrl,
  setPreferredPayment,
} from "../shopApi";
import { STATES } from "../data/indianStates";
import SavingsCelebration from "../components/SavingsCelebration";
import "../Style/Checkout.css";
import { openRazorpay } from "../utils/razorpayCheckout";

// One key per checkout attempt, so a double-click never creates two orders.
const newKey = () =>
  (crypto.randomUUID?.() || `${Date.now()}-${Math.random()}`).replace(/[^A-Za-z0-9_-]/g, "");

// Phones can't scan a QR shown on their own screen, so they go straight to Razorpay.
const isPhone = () =>
  typeof window !== "undefined" &&
  (window.matchMedia?.("(pointer: coarse)").matches ||
    /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || ""));

const EMPTY_FORM = {
  firstName: "",
  lastName: "",
  phone: "",
  email: "",
  address1: "",
  address2: "",
  city: "",
  state: "",
  pincode: "",
};

const Checkout = () => {
  const navigate = useNavigate();
  const [cart] = useState(getCart);
  const [form, setForm] = useState(EMPTY_FORM);
  const [quote, setQuote] = useState(null);
  const [quoteError, setQuoteError] = useState("");
  const [couponInput, setCouponInput] = useState("");
  const [couponCode, setCouponCode] = useState("");
  // Starts with the way to pay chosen on the product page, if any.
  const [paymentMethod, setPaymentMethodState] = useState(() => getPreferredPayment() || "upi");
  const setPaymentMethod = (method) => {
    setPaymentMethodState(method);
    setPreferredPayment(method);
  };
  // Each bump plays the full-screen "you saved" confetti again (0 = not showing).
  const [celebration, setCelebration] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [payOrder, setPayOrder] = useState(null);
  const [refresh, setRefresh] = useState(0);
  // "Send as a gift" (baby showers etc.)
  const [gift, setGift] = useState({ isGift: false, wrap: true, message: "", from: "" });
  const setGiftField = (name, value) => setGift((current) => ({ ...current, [name]: value }));
  const giftForApi = gift.isGift ? gift : { isGift: false };
  const checkoutKey = useRef(newKey());

  const items = useMemo(() => cartToApiItems(cart), [cart]);

  // Real prices, stock and payment options from the server.
  useEffect(() => {
    if (!items.length) return;
    api("/orders/quote", { body: { items, couponCode, gift: { isGift: gift.isGift, wrap: gift.wrap } } })
      .then((data) => {
        setQuote(data);
        setQuoteError("");
        if (!data.options.upi.enabled) setPaymentMethod("cod");
        else if (!data.options.cod.enabled) setPaymentMethod("upi");
      })
      .catch((err) => setQuoteError(err.message));
  }, [items, couponCode, refresh, gift.isGift, gift.wrap]);

  // Once a valid mobile number is typed, save the cart so the store can follow
  // up from Admin → Abandoned carts if the shopper leaves. Never blocks checkout.
  const { firstName, lastName, phone, email, city, state } = form;
  useEffect(() => {
    if (!/^[6-9]\d{9}$/.test(phone) || !items.length) return undefined;
    const timer = setTimeout(() => {
      api("/orders/lead", { body: { phone, firstName, lastName, email, city, state, items } }).catch(() => {});
    }, 1500);
    return () => clearTimeout(timer);
  }, [phone, firstName, lastName, email, city, state, items]);

  // Meta Pixel: InitiateCheckout once, with the server-confirmed total.
  const checkoutTracked = useRef(false);
  useEffect(() => {
    if (checkoutTracked.current || !cart.length || !quote) return;
    checkoutTracked.current = true;
    try {
      if (typeof window.fbq !== "function") return;
      const ids = cart.map((item) => String(item.slug));
      window.fbq("track", "InitiateCheckout", {
        content_ids: ids,
        content_type: "product",
        num_items: cart.reduce((sum, item) => sum + (Number(item.quantity) || 1), 0),
        value: Number(quote.options?.upi?.total ?? quote.options?.cod?.total) || 0,
        currency: "INR",
      });
    } catch {
      /* never let tracking break checkout */
    }
  }, [cart, quote]);

  const coupon = quote?.coupon;
  const couponApplies =
    coupon?.code && (coupon.paymentMethod === "any" || coupon.paymentMethod === paymentMethod);
  const option = quote?.options?.[paymentMethod];

  // What paying online saves (shown in the congrats banner and the confetti popup).
  const upiSaving = quote?.options?.upi?.enabled ? quote.options.upi.discount || 0 : 0;

  const handleChange = (event) => {
    const { name } = event.target;
    let { value } = event.target;
    if (name === "phone") value = value.replace(/\D/g, "").slice(0, 10);
    if (name === "pincode") {
      value = value.replace(/\D/g, "").slice(0, 6);
      // Fill in city and state from the PIN code.
      if (/^[1-9]\d{5}$/.test(value)) {
        api(`/store/pincode/${value}`)
          .then(({ city: pinCity, state: pinState }) =>
            setForm((f) => ({
              ...f,
              city: f.city || pinCity || "",
              state:
                f.state || STATES.find((s) => s.toLowerCase() === String(pinState).toLowerCase()) || f.state,
            })),
          )
          .catch(() => {});
      }
    }
    setForm((previous) => ({ ...previous, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!/^[6-9]\d{9}$/.test(form.phone)) return setError("Please enter a valid 10-digit mobile number.");
    if (!/^[1-9]\d{5}$/.test(form.pincode)) return setError("Please enter a valid 6-digit PIN code.");

    setLoading(true);
    try {
      const order = await api("/orders/checkout", {
        body: {
          items,
          paymentMethod,
          couponCode: couponApplies ? coupon.code : undefined,
          checkoutKey: checkoutKey.current,
          expectedTotal: option?.total,
          gift: giftForApi,
          customer: {
            firstName: form.firstName,
            lastName: form.lastName,
            email: form.email,
            phone: form.phone,
          },
          shippingAddress: {
            line1: form.address1,
            line2: form.address2,
            city: form.city,
            state: form.state,
            pincode: form.pincode,
          },
        },
      });

      if (!order.paymentUrl) {
        navigate(`/order-success?order=${order.orderId}`);
      } else {
        // The payment screen opens Razorpay's payment window straight away.
        setPayOrder(order);
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    } catch (err) {
      setError(err.message);
      checkoutKey.current = newKey();
      // Prices changed since the page loaded: show the new total.
      if (err.code === "PRICE_CHANGED") setRefresh((n) => n + 1);
    } finally {
      setLoading(false);
    }
  };

  if (!cart.length) {
    return (
      <main className="co-page">
        <section className="co-empty">
          <div className="co-empty-icon">
            <ShoppingCart size={46} />
          </div>
          <h1>Your cart is empty</h1>
          <p>Add some products before checking out.</p>
          <Link to="/" className="co-primary-button">
            Continue Shopping <ArrowRight size={18} />
          </Link>
        </section>
      </main>
    );
  }

  if (payOrder) {
    return (
      <UpiPayment
        order={payOrder}
        onCancel={() => {
          api(`/orders/${payOrder.orderId}/cancel-payment`, { method: "POST" }).catch(() => {});
          checkoutKey.current = newKey();
          setPayOrder(null);
        }}
      />
    );
  }

  const field = (name, label, { wide = false, ...props } = {}) => (
    <div className={`form-group ${wide ? "wide" : ""}`}>
      <label htmlFor={name}>{label}</label>
      <input id={name} name={name} value={form[name]} onChange={handleChange} {...props} />
    </div>
  );

  const submitLabel = loading
    ? "Please wait…"
    : paymentMethod === "cod"
      ? option?.advance > 0
        ? `Pay ${formatPrice(option.advance)} & Place Order`
        : `Place Order · ${formatPrice(option?.total)}`
      : `Pay ${formatPrice(option?.total)}`;

  return (
    <main className="co-page">
      <nav className="co-breadcrumb">
        <Link to="/">Home</Link>
        <span>›</span>
        <Link to="/cart">Cart</Link>
        <span>›</span>
        <strong>Checkout</strong>
      </nav>

      <header className="co-heading">
        <div>
          <h1>Checkout</h1>
          <span className="heading-underline" />
        </div>
        <ol className="checkout-steps">
          <li className="active">
            <span>1</span> Details
          </li>
          <li>
            <span>2</span> Payment
          </li>
          <li>
            <span>3</span> Confirmed
          </li>
        </ol>
      </header>

      <form className="co-layout" onSubmit={handleSubmit}>
        <div className="checkout-left">
          <section className="co-card">
            <h2>Delivery Details</h2>
            <p className="co-card-subtitle">Where should we deliver your order?</p>

            <div className="form-grid">
              {field("firstName", "First name *", { required: true, autoComplete: "given-name" })}
              {field("lastName", "Last name", { autoComplete: "family-name" })}

              <div className="form-group">
                <label htmlFor="phone">Mobile number *</label>
                <div className="phone-input">
                  <span>+91</span>
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    inputMode="numeric"
                    placeholder="98765 43210"
                    value={form.phone}
                    onChange={handleChange}
                    required
                    autoComplete="tel-national"
                  />
                </div>
              </div>

              {field("email", "Email (for order updates)", {
                type: "email",
                autoComplete: "email",
                placeholder: "you@example.com",
              })}
              {field("address1", "House no., building, street *", {
                wide: true,
                required: true,
                autoComplete: "address-line1",
              })}
              {field("address2", "Area, landmark", { wide: true, autoComplete: "address-line2" })}
              {field("pincode", "PIN code *", {
                inputMode: "numeric",
                required: true,
                autoComplete: "postal-code",
                placeholder: "411001",
              })}
              {field("city", "City *", { required: true, autoComplete: "address-level2" })}

              <div className="form-group">
                <label htmlFor="state">State *</label>
                <div className="select-wrap">
                  <select id="state" name="state" value={form.state} onChange={handleChange} required>
                    <option value="">Select state</option>
                    {STATES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                  <ChevronDown size={18} />
                </div>
              </div>
            </div>
          </section>

          <section className="co-card co-gift">
            <label className="co-gift-toggle">
              <input
                type="checkbox"
                checked={gift.isGift}
                onChange={(event) => setGiftField("isGift", event.target.checked)}
              />
              <span>
                <strong>🎁 Send as a gift</strong>
                <small>Perfect for baby showers — enter the parents' address above. No prices in the parcel.</small>
              </span>
            </label>

            {gift.isGift && (
              <div className="co-gift-body">
                <label className="co-gift-toggle small">
                  <input
                    type="checkbox"
                    checked={gift.wrap}
                    onChange={(event) => setGiftField("wrap", event.target.checked)}
                  />
                  <span>
                    Gift wrap it{" "}
                    <em>{quote?.gift?.wrapFee ? `+${formatPrice(quote.gift.wrapFee)}` : "FREE"}</em>
                  </span>
                </label>

                <div className="form-group">
                  <label htmlFor="giftMessage">Gift message (printed on a card)</label>
                  <textarea
                    id="giftMessage"
                    rows={3}
                    maxLength={300}
                    placeholder="Congratulations on your little one! 💛"
                    value={gift.message}
                    onChange={(event) => setGiftField("message", event.target.value)}
                  />
                  <small className="co-gift-count">{gift.message.length}/300</small>
                </div>

                <div className="form-group">
                  <label htmlFor="giftFrom">From</label>
                  <input
                    id="giftFrom"
                    maxLength={80}
                    placeholder="Your name"
                    value={gift.from}
                    onChange={(event) => setGiftField("from", event.target.value)}
                  />
                </div>
              </div>
            )}
          </section>

          <section className="co-card">
            <h2>Payment Method</h2>
            <p className="co-card-subtitle">Choose how you'd like to pay.</p>

            {quote?.options?.upi?.enabled && (
              <label className={`pay-option ${paymentMethod === "upi" ? "selected" : ""}`}>
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={paymentMethod === "upi"}
                  onChange={() => {
                    setPaymentMethod("upi");
                    if (quote.options.upi.discount > 0) setCelebration((n) => n + 1);
                  }}
                />
                <span className="pay-option-icon upi">
                  <Smartphone size={24} />
                </span>
                <span className="pay-option-text">
                  <strong>
                    Pay Online (UPI, cards)
                    {quote.options.upi.discountPercent > 0 && (
                      <em>Save {quote.options.upi.discountPercent}%</em>
                    )}
                  </strong>
                  <small>
                    {formatPrice(quote.options.upi.total)} · GPay, PhonePe, Paytm, cards · Faster delivery
                  </small>
                </span>
              </label>
            )}

            {quote?.options?.upi?.enabled && quote?.campaign && (quote.campaign.gift || quote.campaign.voucher) && (
              <div className="pay-perk">
                <Gift size={18} />
                <span>
                  <strong>Pay online and also get:</strong>
                  {quote.campaign.gift && <small>🎁 A free surprise gift in your parcel</small>}
                  {quote.campaign.voucher && (
                    <small>🎟️ A {formatPrice(quote.campaign.voucher.amount)} voucher for your next order</small>
                  )}
                </span>
              </div>
            )}

            {paymentMethod === "upi" && upiSaving > 0 && (
              <div className="upi-congrats" role="status" key={celebration}>
                <span className="upi-congrats-icon" aria-hidden="true">
                  🎉
                </span>
                <span>
                  <strong>Congrats! You've saved {quote.options.upi.discountPercent}% on this order</strong>
                  <small>That's {formatPrice(upiSaving)} off — just for paying online 💛</small>
                </span>
              </div>
            )}

            {quote?.options?.cod?.enabled && (
              <label className={`pay-option ${paymentMethod === "cod" ? "selected" : ""}`}>
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={paymentMethod === "cod"}
                  onChange={() => setPaymentMethod("cod")}
                />
                <span className="pay-option-icon cod">
                  <Banknote size={24} />
                </span>
                <span className="pay-option-text">
                  <strong>
                    Cash on Delivery
                    {quote.options.cod.discountPercent > 0 && <em>Save {quote.options.cod.discountPercent}%</em>}
                  </strong>
                  <small>
                    {quote.options.cod.advance > 0
                      ? `${formatPrice(quote.options.cod.total)} · Pay ${formatPrice(quote.options.cod.advance)} now, ${formatPrice(quote.options.cod.payOnDelivery)} on delivery`
                      : `${formatPrice(quote.options.cod.total)} · Pay in cash when it arrives`}
                  </small>
                </span>
              </label>
            )}
          </section>
        </div>

        <aside className="co-card co-summary">
          <h2>Order Summary</h2>

          {quoteError && <p className="co-alert">{quoteError}</p>}
          {quote?.problems?.map((problem, index) => (
            <p className="co-alert" key={index}>
              {problem.message}
            </p>
          ))}

          <div className="summary-products">
            {(quote?.items || []).map((item) => {
              const saved = cart.find((c) => c.slug === item.slug);
              return (
                <div className="summary-product" key={item.slug}>
                  <div className={`summary-product-image product-image-${saved?.color || "cream"}`}>
                    {item.image ? (
                      <img src={imageUrl(item.image)} alt={item.name} />
                    ) : saved?.icon ? (
                      <span>{saved.icon}</span>
                    ) : (
                      <Baby size={24} />
                    )}
                    <b>{item.quantity}</b>
                  </div>
                  <p>{item.name}</p>
                  <strong>{formatPrice(item.lineTotal)}</strong>
                </div>
              );
            })}
          </div>

          <div className="coupon-box">
            <TicketPercent size={18} />
            <input
              value={couponInput}
              onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
              placeholder="Coupon code"
              aria-label="Coupon code"
            />
            {coupon?.code ? (
              <button
                type="button"
                className="ghost"
                onClick={() => {
                  setCouponCode("");
                  setCouponInput("");
                }}
              >
                Remove
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setCouponCode(couponInput.trim())}
                disabled={!couponInput.trim()}
              >
                Apply
              </button>
            )}
          </div>
          {coupon?.error && <p className="coupon-message error">{coupon.error}</p>}
          {coupon?.code && couponApplies && (
            <p className="coupon-message">🎉 {coupon.code} applied — you save {formatPrice(option?.couponDiscount)}</p>
          )}
          {coupon?.code && !couponApplies && (
            <p className="coupon-message error">
              {coupon.code} only works with {coupon.paymentMethod === "upi" ? "online payment" : "Cash on Delivery"}.
            </p>
          )}

          <div className="summary-row">
            <span>Subtotal</span>
            <strong>{formatPrice(option?.subtotal)}</strong>
          </div>
          {option?.couponDiscount > 0 && (
            <div className="summary-row">
              <span>Coupon ({coupon?.code})</span>
              <strong className="summary-free">−{formatPrice(option.couponDiscount)}</strong>
            </div>
          )}
          {option?.discount > 0 && (
            <div className="summary-row">
              <span>
                {paymentMethod === "cod" ? "COD" : "Online payment"} discount ({option.discountPercent}%)
              </span>
              <strong className="summary-free">−{formatPrice(option.discount)}</strong>
            </div>
          )}
          <div className="summary-row">
            <span>Shipping</span>
            <strong className="summary-free">{option?.shippingFee ? formatPrice(option.shippingFee) : "FREE"}</strong>
          </div>
          {gift.isGift && gift.wrap && (
            <div className="summary-row">
              <span>Gift wrap</span>
              <strong className="summary-free">{option?.giftWrapFee ? formatPrice(option.giftWrapFee) : "FREE"}</strong>
            </div>
          )}
          <div className="summary-divider" />
          <div className="summary-total">
            <span>Total</span>
            <strong>{formatPrice(option?.total)}</strong>
          </div>
          {paymentMethod === "cod" && option?.advance > 0 && (
            <p className="summary-offer">
              Pay <b>{formatPrice(option.advance)}</b> now to confirm, and{" "}
              <b>{formatPrice(option.payOnDelivery)}</b> in cash on delivery.
            </p>
          )}
          {option?.delivery && (
            <p className="summary-delivery">🚚 Estimated delivery: {deliveryWindow(option.delivery)}</p>
          )}

          {error && <p className="co-alert">{error}</p>}

          <button
            type="submit"
            className="co-primary-button wide"
            disabled={loading || !quote || !quote.items?.length}
          >
            <LockKeyhole size={18} />
            {submitLabel}
          </button>
          <p className="summary-secure">🔒 Payments are processed securely by Razorpay</p>
        </aside>
      </form>
      {celebration > 0 && upiSaving > 0 && (
        <SavingsCelebration
          key={celebration}
          amount={formatPrice(upiSaving)}
          percent={quote.options.upi.discountPercent}
          onDone={() => setCelebration(0)}
        />
      )}
    </main>
  );
};

// Step 2 for online payment: a QR code of the Razorpay payment link to scan,
// plus a Pay button. Polls the server until the payment comes through.
function UpiPayment({ order, onCancel }) {
  const navigate = useNavigate();
  const isCodAdvance = order.paymentMethod === "cod";
  const payNow = order.payNow ?? order.total;
  const [checking, setChecking] = useState(false);
  const [message, setMessage] = useState("");
  const qrBox = useRef(null);
  const phone = isPhone();
  const [verifying, setVerifying] = useState(false);
  const [windowClosed, setWindowClosed] = useState(false);

  // Razorpay's payment window, with the customer's details already filled in.
  // If it can't open, phones go to the payment link as before.
  const launchPaymentWindow = async () => {
    const opened = await openRazorpay(order.checkout, {
      onPaid: async (response) => {
        setVerifying(true);
        try {
          const status = await api(`/orders/${order.orderId}/verify-payment`, { body: response });
          if (status.placed) return navigate(`/order-success?order=${order.orderId}`);
        } catch (err) {
          setMessage(err.message);
        }
        setVerifying(false); // the status check below keeps watching
      },
      onClose: () => setWindowClosed(true),
    });
    if (!opened && phone && order.paymentUrl) window.location.assign(order.paymentUrl);
  };
  const openPaymentWindow = () => {
    setMessage("");
    setWindowClosed(false);
    launchPaymentWindow();
  };

  // Open it as soon as this screen appears.
  const autoOpened = useRef(false);
  useEffect(() => {
    if (autoOpened.current) return;
    autoOpened.current = true;
    if (order.checkout) launchPaymentWindow();
    else if (phone && order.paymentUrl) window.location.assign(order.paymentUrl);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Saves the QR as a PNG (store name, amount, order number) to open in any UPI app.
  const downloadQr = () => {
    const qr = qrBox.current?.querySelector("canvas");
    if (!qr) return;

    const pad = 40;
    const qrSize = 600;
    const canvas = document.createElement("canvas");
    canvas.width = qrSize + pad * 2;
    canvas.height = qrSize + pad * 2 + 170;
    const ctx = canvas.getContext("2d");

    ctx.fillStyle = "#fff9f0";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#ffd936";
    ctx.fillRect(0, 0, canvas.width, 90);

    ctx.textAlign = "center";
    ctx.fillStyle = "#171332";
    ctx.font = "900 44px Nunito, Arial, sans-serif";
    ctx.fillText("Mumma's Toddler", canvas.width / 2, 62);

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(pad, 90 + pad / 2, qrSize, qrSize);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(qr, pad, 90 + pad / 2, qrSize, qrSize);

    ctx.fillStyle = "#171332";
    ctx.font = "bold 40px Arial, sans-serif";
    ctx.fillText(`Pay ${formatPrice(payNow)}`, canvas.width / 2, 90 + pad / 2 + qrSize + 60);
    ctx.font = "26px Arial, sans-serif";
    ctx.fillStyle = "#77717c";
    ctx.fillText(
      `Order ${order.orderNumber} · Scan with any UPI app`,
      canvas.width / 2,
      90 + pad / 2 + qrSize + 105,
    );

    const link = document.createElement("a");
    link.download = `MummasToddler-${order.orderNumber}-QR.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  const check = async (manual) => {
    try {
      if (manual) setChecking(true);
      const status = await api(`/orders/${order.orderId}/status`);
      if (status.placed) navigate(`/order-success?order=${order.orderId}`);
      else if (status.status === "expired") navigate(`/order-failed?order=${order.orderId}`);
      else if (manual) setMessage("We haven't received the payment yet. If you've paid, wait a few seconds.");
    } catch {
      /* try again next time */
    } finally {
      if (manual) setChecking(false);
    }
  };

  // Ask the server every 4 seconds whether the payment came through.
  useEffect(() => {
    const timer = setInterval(() => check(false), 4000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [order.orderId]);

  return (
    <main className="co-page">
      <header className="co-heading">
        <div>
          <h1>Complete Your Payment</h1>
          <span className="heading-underline" />
        </div>
        <ol className="checkout-steps">
          <li className="done">
            <span>1</span> Details
          </li>
          <li className="active">
            <span>2</span> Payment
          </li>
          <li>
            <span>3</span> Confirmed
          </li>
        </ol>
      </header>

      <section className="co-card pay-card">
        <p className="pay-order-number">Order {order.orderNumber}</p>
        <p className="pay-amount">{formatPrice(payNow)}</p>

        {isCodAdvance ? (
          <p className="summary-offer">
            Pay <b>{formatPrice(payNow)}</b> now to confirm your Cash on Delivery order. The remaining{" "}
            <b>{formatPrice(order.payOnDelivery)}</b> is paid in cash on delivery.
          </p>
        ) : (
          order.discount > 0 && (
            <p className="summary-offer">
              🎉 <b>{order.discountPercent}% off</b> for paying online — you save <b>{formatPrice(order.discount)}</b>
            </p>
          )
        )}

        {verifying ? (
          <p className="pay-hint">
            <span className="pay-dot" /> Confirming your payment… please don't close this page.
          </p>
        ) : phone || order.checkout ? (
          <p className="pay-hint">
            {windowClosed ? "Payment not finished yet. " : ""}
            Tap the button below and choose GPay, PhonePe, Paytm or any UPI app.
          </p>
        ) : null}

        {!phone && order.paymentUrl && (
          <>
            <p className="pay-hint">{order.checkout ? "Or scan" : "Scan"} with your phone camera or any UPI app</p>
            <div className="pay-qr" ref={qrBox}>
              <QRCodeCanvas value={order.paymentUrl} size={230} level="M" fgColor="#171332" />
              <span className="pay-qr-badge">
                <Baby size={22} />
              </span>
            </div>
            <div className="pay-apps">
              <span>GPay</span>
              <span>PhonePe</span>
              <span>Paytm</span>
              <span>BHIM</span>
            </div>
            <button type="button" className="co-link pay-download" onClick={downloadQr}>
              <Download size={16} /> Download QR
            </button>
          </>
        )}

        {order.checkout ? (
          <button type="button" className="co-primary-button wide" onClick={openPaymentWindow} disabled={verifying}>
            Pay {formatPrice(payNow)} now <ArrowRight size={18} />
          </button>
        ) : (
          <a className="co-primary-button wide" href={order.paymentUrl}>
            Pay {formatPrice(payNow)} with Razorpay <ArrowRight size={18} />
          </a>
        )}

        <p className="pay-waiting">
          <span className="pay-dot" /> Waiting for payment… this page updates automatically.
        </p>
        {message && <p className="coupon-message error">{message}</p>}

        <div className="pay-actions">
          <button type="button" className="co-secondary-button" disabled={checking} onClick={() => check(true)}>
            <RefreshCw size={16} /> {checking ? "Checking…" : "I've paid — check now"}
          </button>
          <button type="button" className="co-secondary-button" onClick={onCancel}>
            <ArrowLeft size={16} /> Change details
          </button>
        </div>
      </section>
    </main>
  );
}

export default Checkout;
