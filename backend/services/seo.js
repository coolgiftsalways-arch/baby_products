// Search engines and WhatsApp/Facebook link previews read the page's HTML
// without running the React app, so the server fills in each page's title,
// description and preview image before sending index.html.
import Product from "../models/Product.js";
import { ratingSummaries } from "../controllers/reviewController.js";
import { env } from "../config/env.js";
import { publicStoreConfig } from "../config/store.js";

// The FAQ text lives with the storefront's policies; read it for Google's FAQ
// results. If the file can't be loaded the page simply goes without them.
let policiesModule = null;
const loadPolicies = async () => {
  if (policiesModule === null) {
    policiesModule = await import("../../frontend/src/data/policies.js").catch(() => false);
  }
  return policiesModule || null;
};

const SITE_NAME = "Mumma's Toddler";
const DEFAULT_TITLE = `${SITE_NAME} – Baby Gadgets & Smart Essentials Online in India`;
const DEFAULT_DESCRIPTION =
  "Baby gadgets & smart essentials in India — feeding, bath, sleep, travel and play. Cash on Delivery and extra off with UPI.";

const PAGES = {
  "/": { title: DEFAULT_TITLE },
  "/shop": {
    title: `Shop All Baby Products | ${SITE_NAME}`,
    description: "Browse every baby product we sell — feeding, bath time, sleep, travel, toys and more. Cash on Delivery available across India.",
  },
  "/about": {
    title: `About Us | ${SITE_NAME}`,
    description:
      "Mumma's Toddler hand-picks smart, easy-to-use baby gadgets for Indian parents — with Cash on Delivery, 7-day returns and delivery across India.",
  },
  "/contact": {
    title: `Customer Care | ${SITE_NAME}`,
    description: "Questions about an order or a product? Reach us on WhatsApp, phone or email.",
  },
  "/track-order": { title: `Track Your Order | ${SITE_NAME}`, description: "Track your Mumma's Toddler order with your order number." },
  "/privacy-policy": { title: `Privacy Policy | ${SITE_NAME}` },
  "/terms": { title: `Terms & Conditions | ${SITE_NAME}` },
  "/shipping-policy": {
    title: `Shipping & Delivery Policy | ${SITE_NAME}`,
    description: "Delivery times, charges and tracking for Mumma's Toddler orders across India.",
  },
  "/cancellation-policy": { title: `Cancellation Policy | ${SITE_NAME}` },
  "/returns": {
    title: `Returns & Refunds Policy | ${SITE_NAME}`,
    description: "7-day easy returns, replacements for damaged items and how refunds work at Mumma's Toddler.",
  },
  "/faq": {
    title: `FAQs | ${SITE_NAME}`,
    description: "Answers to common questions about delivery, Cash on Delivery, returns, refunds and order tracking.",
  },
};

// Every address the storefront has a page for (anything else gets a 404 status).
const KNOWN_PAGES = new Set([...Object.keys(PAGES), "/cart", "/checkout", "/order-success", "/order-failed", "/refund-policy"]);
const isKnownPath = (path) => KNOWN_PAGES.has(path) || /^\/product\/[^/]+$/.test(path) || /^\/admin(\/|$)/.test(path);

// Pages Google should list (products are added from the database).
export const SITEMAP_PAGES = ["/", "/shop", "/about", "/contact", "/track-order", "/faq", "/shipping-policy", "/returns", "/cancellation-policy", "/privacy-policy", "/terms"];

const escapeHtml = (value) =>
  String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

// JSON inside <script>: stop "</script>" from ending the tag early.
const safeJson = (data) => JSON.stringify(data).replace(/</g, "\\u003c");

export const siteOrigin = (req) => `${req.protocol}://${req.host}`;

const absolute = (origin, url) => (!url ? "" : /^https?:\/\//i.test(url) ? url : `${origin}${url.startsWith("/") ? "" : "/"}${url}`);

const plain = (value, max = 600) => String(value || "").replace(/\s+/g, " ").trim().slice(0, max);

// What people (and crawlers) without JavaScript see: a plain, readable version
// of the page. The React app replaces it as soon as it starts.
function productFallback(product, origin, description) {
  const image = product.images?.[0] ? absolute(origin, product.images[0]) : "";
  const features = (product.features || []).slice(0, 10).map((item) => `<li>${escapeHtml(item)}</li>`).join("");
  return [
    `<h1>${escapeHtml(product.name)}</h1>`,
    image ? `<img src="${escapeHtml(image)}" alt="${escapeHtml(product.name)}" width="400" />` : "",
    `<p><strong>₹${product.price.toLocaleString("en-IN")}</strong>${
      product.compareAtPrice > product.price ? ` <del>₹${product.compareAtPrice.toLocaleString("en-IN")}</del>` : ""
    }</p>`,
    `<p>${escapeHtml(plain(product.description || description, 1500))}</p>`,
    features ? `<ul>${features}</ul>` : "",
    `<p><a href="/shop">See all baby products</a></p>`,
  ].join("");
}

async function catalogueFallback(heading) {
  const products = await Product.find({ status: "active" }).select("name slug price").sort({ createdAt: -1 }).limit(60).lean();
  const items = products
    .map((p) => `<li><a href="/product/${encodeURIComponent(p.slug)}">${escapeHtml(p.name)}</a> – ₹${Number(p.price).toLocaleString("en-IN")}</li>`)
    .join("");
  return `<h1>${escapeHtml(heading)}</h1><ul>${items}</ul>`;
}

function organizationSchema(origin) {
  const config = publicStoreConfig();
  const support = config.support || {};
  const sameAs = [support.instagram, support.facebook, support.youtube].filter(Boolean);
  const phone = support.phone || (support.whatsapp ? `+${support.whatsapp}` : "");
  return [
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: SITE_NAME,
      ...(config.business?.legalName && { legalName: config.business.legalName }),
      url: `${origin}/`,
      logo: `${origin}/favicon.png`,
      ...(sameAs.length && { sameAs }),
      ...((phone || support.email) && {
        contactPoint: {
          "@type": "ContactPoint",
          contactType: "customer service",
          areaServed: "IN",
          availableLanguage: ["English", "Hindi"],
          ...(phone && { telephone: phone }),
          ...(support.email && { email: support.email }),
        },
      }),
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: SITE_NAME,
      url: `${origin}/`,
    },
  ];
}

async function faqSchema() {
  const policies = await loadPolicies();
  const faq = policies?.POLICIES?.faq;
  if (!faq || !policies.policyContext) return null;
  const config = publicStoreConfig();
  const ctx = policies.policyContext(config, {
    brand: SITE_NAME,
    legalName: config.business?.legalName || "",
    address: config.business?.address || "",
    grievanceOfficer: config.business?.grievanceOfficer || "",
  });
  const entries = faq.sections(ctx).filter((section) => section?.heading && section.paragraphs?.length);
  if (!entries.length) return null;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: entries.map((section) => ({
      "@type": "Question",
      name: section.heading,
      acceptedAnswer: {
        "@type": "Answer",
        text: section.paragraphs
          .flat()
          .filter((item) => typeof item === "string")
          .join(" "),
      },
    })),
  };
}

async function productMeta(slug, origin) {
  const product = await Product.findBySlug(slug, { status: "active" });
  if (!product) return null;

  const url = `${origin}/product/${product.slug}`;
  const image = absolute(origin, product.images?.[0]);
  const description =
    product.shortDescription || product.label || String(product.description || "").slice(0, 160) || DEFAULT_DESCRIPTION;
  const rating = (await ratingSummaries([product._id])).get(String(product._id));

  const schema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description,
    sku: product.sku,
    url,
    ...(product.images?.length && { image: product.images.map((src) => absolute(origin, src)) }),
    brand: { "@type": "Brand", name: "Mumma's Toddler" },
    ...(product.category && product.category !== "Other" && { category: product.category }),
    offers: {
      "@type": "Offer",
      priceCurrency: "INR",
      price: product.price,
      availability: product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
      seller: { "@type": "Organization", name: SITE_NAME },
      url,
      shippingDetails: {
        "@type": "OfferShippingDetails",
        shippingRate: { "@type": "MonetaryAmount", value: env.store.shippingFee || 0, currency: "INR" },
        shippingDestination: { "@type": "DefinedRegion", addressCountry: "IN" },
      },
      hasMerchantReturnPolicy: {
        "@type": "MerchantReturnPolicy",
        applicableCountry: "IN",
        returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
        merchantReturnDays: 7,
        returnMethod: "https://schema.org/ReturnByMail",
      },
    },
    ...(rating?.count && {
      aggregateRating: { "@type": "AggregateRating", ratingValue: rating.average, reviewCount: rating.count },
    }),
  };

  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${origin}/` },
      { "@type": "ListItem", position: 2, name: "Shop", item: `${origin}/shop` },
      ...(product.category && product.category !== "Other"
        ? [{ "@type": "ListItem", position: 3, name: product.category, item: `${origin}/shop?category=${encodeURIComponent(product.category)}` }]
        : []),
      { "@type": "ListItem", position: product.category && product.category !== "Other" ? 4 : 3, name: product.name, item: url },
    ],
  };

  return {
    title: `${product.name} – ₹${product.price.toLocaleString("en-IN")} | ${SITE_NAME}`,
    description,
    image,
    url,
    type: "product",
    schema: [schema, breadcrumb],
    fallback: productFallback(product, origin, description),
  };
}

/** For an old product address (before a rename): the product's current address. */
export async function productRedirect(req) {
  const slug = /^\/product\/([^/]+)\/?$/.exec(req.path)?.[1];
  if (!slug) return null;
  let wanted;
  try {
    wanted = decodeURIComponent(slug).toLowerCase().slice(0, 80);
  } catch {
    return null;
  }
  const product = await Product.findOne({ oldSlugs: wanted, slug: { $ne: wanted }, status: "active" })
    .select("slug")
    .lean();
  return product ? `/product/${product.slug}` : null;
}

/** Whether the storefront has a page at this address (for the 404 status). */
export function isKnownPage(req) {
  const path = req.path.replace(/\/+$/, "") || "/";
  return isKnownPath(path);
}

/** index.html with this page's title, description, preview image and structured data filled in. */
export async function renderIndex(html, req) {
  const origin = siteOrigin(req);
  const path = req.path.replace(/\/+$/, "") || "/";

  let meta = null;
  const productSlug = /^\/product\/([^/]+)$/.exec(path)?.[1];
  if (productSlug) {
    try {
      meta = await productMeta(decodeURIComponent(productSlug).toLowerCase().slice(0, 80), origin);
    } catch {
      meta = null; // never let previews break the page
    }
  }
  if (!meta) meta = { ...(PAGES[path] || {}), url: `${origin}${path === "/" ? "/" : path}` };
  const notFound = !productSlug && !isKnownPath(path);
  if (notFound) meta = { title: `Page not found | ${SITE_NAME}`, url: `${origin}${path}` };

  // Extra structured data and no-JavaScript content for the main pages.
  try {
    if (path === "/") {
      meta.schema = organizationSchema(origin);
      meta.fallback = await catalogueFallback("Smart baby gadgets & essentials – shop online in India");
    } else if (path === "/shop") {
      meta.fallback = await catalogueFallback("All baby products");
    } else if (path === "/faq") {
      const faq = await faqSchema();
      if (faq) meta.schema = faq;
    }
  } catch {
    // never let extras break the page
  }

  const title = meta.title || DEFAULT_TITLE;
  const description = meta.description || DEFAULT_DESCRIPTION;
  const image = meta.image || `${origin}/og-image.jpg`;
  const noindex = notFound || /^\/(admin|checkout|cart|order-)/.test(path);

  const head = [
    `<title>${escapeHtml(title)}</title>`,
    `<meta name="description" content="${escapeHtml(description)}" />`,
    `<link rel="canonical" href="${escapeHtml(meta.url)}" />`,
    noindex ? `<meta name="robots" content="noindex" />` : "",
    `<meta property="og:site_name" content="${escapeHtml(SITE_NAME)}" />`,
    `<meta property="og:type" content="${meta.type || "website"}" />`,
    `<meta property="og:title" content="${escapeHtml(title)}" />`,
    `<meta property="og:description" content="${escapeHtml(description)}" />`,
    `<meta property="og:url" content="${escapeHtml(meta.url)}" />`,
    `<meta property="og:image" content="${escapeHtml(image)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    ...[meta.schema]
      .flat()
      .filter(Boolean)
      .map((schema) => `<script type="application/ld+json">${safeJson(schema)}</script>`),
  ]
    .filter(Boolean)
    .join("\n    ");

  // index.html carries the default <title> and description; replace them.
  let page = html
    .replace(/<title>[\s\S]*?<\/title>/i, "")
    .replace(/<meta\s+name="description"[^>]*>/i, "")
    .replace(/<\/head>/i, `    ${head}\n  </head>`);

  // Readable page for visitors and crawlers that don't run JavaScript.
  if (meta.fallback) {
    page = page.replace(
      /<noscript>[\s\S]*?<\/noscript>/i,
      `<noscript><p>Please turn on JavaScript for the full shop.</p>${meta.fallback}</noscript>`,
    );
  }
  return page;
}

export async function renderSitemap(req) {
  const origin = siteOrigin(req);
  const products = await Product.find({ status: "active" }).select("slug updatedAt").lean();
  const urls = [
    ...SITEMAP_PAGES.map((page) => `  <url><loc>${origin}${page}</loc></url>`),
    ...products.map(
      (product) =>
        `  <url><loc>${origin}/product/${encodeURIComponent(product.slug)}</loc>${
          product.updatedAt ? `<lastmod>${new Date(product.updatedAt).toISOString().slice(0, 10)}</lastmod>` : ""
        }</url>`,
    ),
  ];
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`;
}

export function renderRobots(req) {
  return [
    "User-agent: *",
    "Disallow: /admin",
    "Disallow: /checkout",
    "Disallow: /cart",
    "Disallow: /order-success",
    "Disallow: /order-failed",
    // The shop loads its products, pictures and settings from these, so
    // Google needs them to see product pages the way shoppers do.
    "Allow: /api/products",
    "Allow: /api/media/",
    "Allow: /api/store/config",
    "Disallow: /api/",
    "",
    `Sitemap: ${siteOrigin(req)}/sitemap.xml`,
    "",
  ].join("\n");
}
