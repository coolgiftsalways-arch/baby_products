// Your business details, used by the storefront (footer, Contact page,
// policies) and the admin panel (WhatsApp messages to customers).
//
// Support email, phone, WhatsApp and Instagram are normally set in
// Admin → Settings (or SUPPORT_* in backend/.env); the values below are only
// a fallback for when those are empty. Leave a field "" to hide it.
export const BUSINESS = {
  brand: "Mumma's Toddler",
  tradeName: "Mumma's Toddler",
  // Your live domain, without https:// (used in links sent to customers).
  website: typeof window !== "undefined" ? window.location.host : "",
  email: "",
  phone: "",
  // Digits only, with country code, e.g. 919876543210
  whatsapp: "",
  instagram: "",

  // Shown on the Contact page and in the policies. Indian e-commerce rules
  // ask online sellers to show their legal name, address and a grievance
  // officer, so please fill these in.
  legalName: "",
  address: "",
  grievanceOfficer: "",
};
