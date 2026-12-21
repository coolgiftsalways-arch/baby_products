// Text of the policy pages (Shipping, Returns, Cancellation, Privacy, Terms, FAQ).
//
// Delivery days, shipping charges, discounts and contact details come from the
// live store settings, so the policies always match what checkout really does.
// Please read these through and change anything that doesn't match how you
// run your business.

const LAST_UPDATED = "14 December 2026";

const rupees = (value) => `₹${Number(value || 0).toLocaleString("en-IN")}`;

const dayRange = (delivery, fallback) => {
  if (!delivery) return fallback;
  const { minDays, maxDays } = delivery;
  if (minDays && maxDays && minDays !== maxDays) return `${minDays}–${maxDays} working days`;
  if (maxDays) return `${maxDays} working days`;
  return fallback;
};

// Everything the policies need to know, from the store settings.
export function policyContext(config, business) {
  const support = config?.support || {};
  const upi = config?.payment?.upi || {};
  const cod = config?.payment?.cod || {};
  const shipping = config?.shipping || {};
  const legal = config?.business || {};
  const whatsapp = String(support.whatsapp || business.whatsapp || "").replace(/\D/g, "");

  return {
    brand: business.brand,
    legalName: legal.legalName || business.legalName || business.brand,
    address: legal.address || business.address,
    grievanceOfficer: legal.grievanceOfficer || business.grievanceOfficer,
    gstin: legal.gstin || "",
    email: support.email || business.email,
    phone: support.phone || business.phone,
    whatsapp,
    upiEnabled: upi.enabled !== false,
    upiDiscount: upi.discountPercent || 0,
    codEnabled: cod.enabled !== false,
    codAdvance: cod.advance || 0,
    upiDays: dayRange(upi.delivery, "3–5 working days"),
    codDays: dayRange(cod.delivery, "7–10 working days"),
    shippingFee: shipping.fee || 0,
    freeAbove: shipping.freeAbove || 0,
  };
}

const contactLine = (ctx) => {
  const ways = [
    ctx.email && `email ${ctx.email}`,
    ctx.whatsapp && `WhatsApp +${ctx.whatsapp}`,
    ctx.phone && `call ${ctx.phone}`,
  ].filter(Boolean);
  return ways.length
    ? `You can reach us on ${ways.join(", ")}, or through our Contact Us page.`
    : "You can reach us through our Contact Us page.";
};

const shippingChargeText = (ctx) => {
  if (!ctx.shippingFee) return "Delivery is free on all orders across India.";
  if (ctx.freeAbove) {
    return `A delivery charge of ${rupees(ctx.shippingFee)} applies to orders below ${rupees(
      ctx.freeAbove,
    )}. Orders of ${rupees(ctx.freeAbove)} or more ship free.`;
  }
  return `A delivery charge of ${rupees(ctx.shippingFee)} applies to every order and is shown at checkout before you pay.`;
};

export const POLICIES = {
  "shipping-policy": {
    title: "Shipping & Delivery Policy",
    intro: "How and when your order reaches you.",
    sections: (ctx) => [
      {
        heading: "Where we deliver",
        paragraphs: [
          "We deliver to most pin codes across India through trusted courier partners. You can check your pin code at checkout.",
        ],
      },
      {
        heading: "Delivery charges",
        paragraphs: [shippingChargeText(ctx)],
      },
      {
        heading: "Delivery time",
        list: [
          ctx.upiEnabled && `Prepaid (UPI / online) orders: usually delivered in ${ctx.upiDays}.`,
          ctx.codEnabled && `Cash on Delivery orders: usually delivered in ${ctx.codDays}.`,
          "Remote areas, public holidays, weather or courier delays can sometimes add a few days.",
        ].filter(Boolean),
      },
      {
        heading: "Tracking your order",
        paragraphs: [
          "Once your parcel is shipped we send you the courier name and tracking number. You can follow it any time on our Track Order page using your order number (it starts with BBG-).",
        ],
      },
      {
        heading: "Receiving your parcel",
        paragraphs: [
          "Please check that the parcel is sealed before accepting it. If the box looks damaged or tampered with, please refuse it or record a video while opening it, and contact us within 48 hours.",
        ],
      },
      { heading: "Questions", paragraphs: [contactLine(ctx)] },
    ],
  },

  returns: {
    title: "Returns & Refunds Policy",
    intro: "7-day easy returns on eligible products.",
    sections: (ctx) => [
      {
        heading: "7-day returns",
        paragraphs: [
          "If you are not happy with a product, you can ask for a return within 7 days of delivery.",
        ],
        list: [
          "The product must be unused, clean and in its original packaging with all tags, parts and accessories.",
          "For hygiene reasons, products that touch a baby's mouth or skin (such as feeding bottles, nipples, teethers, pacifiers and grooming items) can only be returned unopened and sealed, or if they arrive damaged, faulty or wrong.",
          "Products damaged by misuse or normal wear are not eligible.",
        ],
      },
      {
        heading: "Damaged, faulty or wrong items",
        paragraphs: [
          "If your order arrives damaged, faulty or is not what you ordered, contact us within 48 hours of delivery with your order number and photos or an unboxing video. We will send a free replacement or a full refund, and you will not pay for the return.",
        ],
      },
      {
        heading: "How to request a return",
        list: [
          "Contact us with your order number and the reason for the return.",
          "We will arrange a pickup where the courier serves your pin code, or share an address to send it to.",
          "Once the product reaches us and passes a quick check, we process your refund or replacement.",
        ],
      },
      {
        heading: "Refunds",
        list: [
          "Prepaid (UPI / online) orders are refunded to the original payment method.",
          ctx.codEnabled && "Cash on Delivery orders are refunded by UPI or bank transfer to details you share with us.",
          "Refunds are started within 2 working days of the return reaching us. Banks usually take 5–7 working days to show the money.",
          "Delivery charges and gift wrap fees are refunded only when the item was damaged, faulty or wrong.",
        ].filter(Boolean),
      },
      { heading: "Contact", paragraphs: [contactLine(ctx)] },
    ],
  },

  "cancellation-policy": {
    title: "Cancellation Policy",
    intro: "Changed your mind? Here's how cancellations work.",
    sections: (ctx) => [
      {
        heading: "Before your order ships",
        paragraphs: [
          "You can cancel any order free of charge until it has been handed to the courier. Contact us with your order number as soon as possible.",
        ],
      },
      {
        heading: "After your order ships",
        paragraphs: [
          "Once an order has shipped it can no longer be cancelled. You can refuse the parcel at delivery or follow our Returns & Refunds Policy after it arrives.",
          ctx.codEnabled &&
            "Please don't refuse Cash on Delivery parcels without a reason: repeated refusals may mean we can only accept prepaid orders from you in future.",
        ].filter(Boolean),
      },
      {
        heading: "Unpaid online orders",
        paragraphs: [
          "If an online (UPI) payment is not completed within the payment window, the order is cancelled automatically and nothing is charged.",
        ],
      },
      {
        heading: "Cancellations by us",
        paragraphs: [
          "We may cancel an order if a product is out of stock, the address cannot be served by our couriers, or there is a pricing error. If you have already paid, you get a full refund to the original payment method.",
        ],
      },
      {
        heading: "Refund time",
        paragraphs: [
          "Refunds for cancelled prepaid orders are started within 2 working days. Banks usually take 5–7 working days to show the money.",
        ],
      },
      { heading: "Contact", paragraphs: [contactLine(ctx)] },
    ],
  },

  "privacy-policy": {
    title: "Privacy Policy",
    intro: "What we collect, why we collect it and how we keep it safe.",
    sections: (ctx) => [
      {
        heading: "Who we are",
        paragraphs: [
          `This website is run by ${ctx.legalName}${ctx.address ? `, ${ctx.address}` : ""}. This policy explains how we handle your personal information when you visit or shop with us.`,
        ],
      },
      {
        heading: "What we collect",
        list: [
          "Order details: your name, mobile number, email address and delivery address.",
          "Messages you send us through the Contact Us page, email or WhatsApp.",
          "Basic technical information such as your browser, device and the pages you visit, collected with cookies.",
        ],
      },
      {
        heading: "What we do not collect",
        paragraphs: [
          "Online payments are handled by Razorpay. We never see or store your card numbers, UPI PIN or bank passwords.",
        ],
      },
      {
        heading: "How we use it",
        list: [
          "To process, deliver and support your orders.",
          "To send order confirmations and delivery updates by email, SMS or WhatsApp.",
          "To answer your questions and handle returns.",
          "To improve our website and show relevant ads (for example through the Meta Pixel).",
          "To prevent fraud and meet our legal obligations.",
        ],
      },
      {
        heading: "Who we share it with",
        paragraphs: [
          "We only share what is needed with the companies that help us run the store: our payment gateway (Razorpay), courier and shipping partners, email providers, and advertising and analytics services (Meta). We never sell your personal information.",
        ],
      },
      {
        heading: "Cookies",
        paragraphs: [
          "We use cookies and your browser's storage to keep your cart, remember your preferences and measure our ads. You can clear or block cookies in your browser settings; the shop will still work, but your cart may be forgotten.",
        ],
      },
      {
        heading: "How long we keep it",
        paragraphs: [
          "We keep order records for as long as tax and accounting laws require, and other information only as long as it is useful for the purposes above.",
        ],
      },
      {
        heading: "Your choices",
        paragraphs: [
          `You can ask us to show, correct or delete your personal information, or to stop sending you marketing messages, at any time. ${contactLine(ctx)}`,
        ],
      },
      ctx.grievanceOfficer && {
        heading: "Grievance Officer",
        paragraphs: [`${ctx.grievanceOfficer}${ctx.email ? ` — ${ctx.email}` : ""}`],
      },
    ].filter(Boolean),
  },

  terms: {
    title: "Terms & Conditions",
    intro: "The rules for using this website and buying from us.",
    sections: (ctx) => [
      {
        heading: "About these terms",
        paragraphs: [
          `This website is run by ${ctx.legalName}${ctx.address ? `, ${ctx.address}` : ""}. By using it or placing an order, you agree to these terms. Please read them along with our Shipping, Returns & Refunds, Cancellation and Privacy policies.`,
        ],
      },
      {
        heading: "Products and prices",
        list: [
          "We try to show every product, colour and price accurately. Small differences in colour can happen because of screen settings.",
          "All prices are in Indian Rupees and include applicable taxes unless stated otherwise.",
          "Prices and offers can change without notice. The price you pay is the one shown at checkout when you place the order.",
          "If a product is listed at a clearly wrong price, we may cancel the order and refund you in full.",
        ],
      },
      {
        heading: "Orders and payment",
        list: [
          "An order is confirmed when you receive our order confirmation.",
          ctx.upiEnabled &&
            `Online payments are processed securely by Razorpay.${
              ctx.upiDiscount ? ` Prepaid (UPI) orders get ${ctx.upiDiscount}% off, shown at checkout.` : ""
            }`,
          ctx.codEnabled && "Cash on Delivery is available on eligible pin codes. Please keep the exact amount ready.",
          "We may refuse or cancel orders that look fraudulent, or that we cannot deliver.",
        ].filter(Boolean),
      },
      {
        heading: "Using products safely",
        paragraphs: [
          "Always read the instructions and safety warnings that come with a product, and use baby products under adult supervision. Products are not a replacement for medical advice.",
        ],
      },
      {
        heading: "Coupons and offers",
        paragraphs: [
          "Coupons and offers are valid for the period and on the conditions shown, cannot be exchanged for cash and cannot be combined unless stated.",
        ],
      },
      {
        heading: "Website content",
        paragraphs: [
          `The text, photos, videos and design of this website belong to ${ctx.brand} or are used with permission, and may not be copied without our written consent.`,
        ],
      },
      {
        heading: "Limitation of liability",
        paragraphs: [
          "To the extent the law allows, our responsibility for any order is limited to the amount you paid for it. Nothing in these terms limits your rights under the Consumer Protection Act, 2019.",
        ],
      },
      {
        heading: "Governing law",
        paragraphs: ["These terms are governed by the laws of India."],
      },
      {
        heading: "Contact and grievances",
        paragraphs: [
          contactLine(ctx),
          ctx.grievanceOfficer && `Grievance Officer: ${ctx.grievanceOfficer}.`,
          "We acknowledge complaints within 48 hours and aim to resolve them within 30 days.",
        ].filter(Boolean),
      },
    ],
  },

  faq: {
    title: "Frequently Asked Questions",
    intro: "Quick answers to the questions parents ask us most.",
    sections: (ctx) => [
      {
        heading: "How long does delivery take?",
        paragraphs: [
          [
            ctx.upiEnabled && `Prepaid (UPI) orders usually arrive in ${ctx.upiDays}.`,
            ctx.codEnabled && `Cash on Delivery orders usually arrive in ${ctx.codDays}.`,
          ]
            .filter(Boolean)
            .join(" "),
        ],
      },
      {
        heading: "Do you charge for delivery?",
        paragraphs: [shippingChargeText(ctx)],
      },
      ctx.codEnabled && {
        heading: "Is Cash on Delivery available?",
        paragraphs: [
          ctx.codAdvance > 0
            ? `Yes, on most pin codes across India. To confirm a Cash on Delivery order you pay a small advance of ${rupees(ctx.codAdvance)} online; it is taken off your total, and you pay the rest in cash when the parcel arrives.`
            : "Yes, on most pin codes across India. You'll see it as a payment option at checkout.",
        ],
      },
      ctx.upiEnabled &&
        ctx.upiDiscount > 0 && {
          heading: "Is there a discount for paying online?",
          paragraphs: [`Yes — prepaid (UPI) orders get ${ctx.upiDiscount}% off. The discount is applied automatically at checkout.`],
        },
      {
        heading: "How do I track my order?",
        paragraphs: [
          "Go to the Track Order page and enter your order number (it starts with BBG-). You'll find it in your order confirmation.",
        ],
      },
      {
        heading: "Can I cancel my order?",
        paragraphs: ["Yes, free of charge until it ships. See our Cancellation Policy for details."],
      },
      {
        heading: "What if my product arrives damaged?",
        paragraphs: [
          "Contact us within 48 hours of delivery with your order number and photos or an unboxing video. We'll send a replacement or a full refund.",
        ],
      },
      {
        heading: "Can I return a product?",
        paragraphs: ["Yes, within 7 days of delivery for eligible products. See our Returns & Refunds Policy."],
      },
      {
        heading: "Are your products safe for my baby?",
        paragraphs: [
          "We choose products made with baby-safe materials. Please always follow the age guidance and safety instructions that come with each product.",
        ],
      },
      { heading: "I have another question", paragraphs: [contactLine(ctx)] },
    ].filter(Boolean),
  },
};

export const POLICY_LAST_UPDATED = LAST_UPDATED;
