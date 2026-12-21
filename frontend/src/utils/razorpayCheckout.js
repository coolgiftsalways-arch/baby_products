// Opens Razorpay's payment window right on our checkout page (Standard
// Checkout). The customer's mobile number, email and name are already filled
// in and hidden, and UPI apps are shown first, so most people pay with one or
// two taps: pick GPay / PhonePe / Paytm → approve in the app.
//
// `checkout` comes from the server with the order (see checkoutResponse in
// backend/controllers/orderController.js).

const SCRIPT_URL = "https://checkout.razorpay.com/v1/checkout.js";
let loading = null;

export function loadRazorpay() {
  if (window.Razorpay) return Promise.resolve(true);
  if (!loading) {
    loading = new Promise((resolve) => {
      const script = document.createElement("script");
      script.src = SCRIPT_URL;
      script.async = true;
      script.onload = () => resolve(Boolean(window.Razorpay));
      script.onerror = () => {
        loading = null; // try again next time
        resolve(false);
      };
      document.head.appendChild(script);
    });
  }
  return loading;
}

/**
 * Opens the payment window. Resolves false if Razorpay couldn't be loaded
 * (then use the payment link instead).
 *   onPaid(response)  – Razorpay's signed result, to send to the server
 *   onClose()         – the customer closed the window without paying
 */
export async function openRazorpay(checkout, { onPaid, onClose }) {
  if (!checkout?.key || !checkout?.orderId) return false;
  const ready = await loadRazorpay();
  if (!ready) return false;

  const hasEmail = Boolean(checkout.prefill?.email);

  const options = {
    key: checkout.key,
    order_id: checkout.orderId,
    amount: checkout.amount,
    currency: checkout.currency || "INR",
    name: checkout.name,
    description: checkout.description,
    prefill: { ...checkout.prefill, ...(checkout.upiOnly ? { method: "upi" } : {}) },
    // Already typed at checkout: don't ask again.
    readonly: { contact: true, name: true, email: hasEmail },
    hidden: { contact: true, email: hasEmail },
    remember_customer: false,
    theme: { color: "#171332" },
    // UPI first (GPay, PhonePe, Paytm…), other ways below unless UPI-only.
    config: {
      display: {
        blocks: {
          upi: {
            name: "Pay with any UPI app",
            instruments: [{ method: "upi" }],
          },
        },
        sequence: ["block.upi"],
        preferences: { show_default_blocks: !checkout.upiOnly },
      },
    },
    retry: { enabled: true, max_count: 4 },
    handler: (response) => onPaid?.(response),
    modal: {
      ondismiss: () => onClose?.(),
      confirm_close: true, // "Are you sure?" before closing mid-payment
    },
  };

  try {
    const instance = new window.Razorpay(options);
    instance.open();
    return true;
  } catch (error) {
    console.warn("Razorpay window could not open:", error);
    return false;
  }
}
