// Shared product catalogue used by the Home and Shop pages.

export const categories = [
  { name: "Baby Monitors", icon: "📹", color: "pink" },
  { name: "Bottle Warmers", icon: "🍼", color: "peach" },
  { name: "Sterilizers", icon: "🧴", color: "lavender" },
  { name: "Nasal Aspirators", icon: "💧", color: "blue" },
  { name: "Sleep Aids & Night Lights", icon: "🐰", color: "yellow" },
  { name: "Baby Carriers", icon: "👶", color: "purple" },
  { name: "Safety Gadgets", icon: "🛡️", color: "cream" },
  { name: "Feeding Gadgets", icon: "🥤", color: "sky" },
  { name: "Toys & Learning", icon: "🧸", color: "peach" },
  { name: "Bath Toys", icon: "🛁", color: "blue" },
  { name: "Cribs & Playpens", icon: "🛏️", color: "lavender" },
];

export const products = [
  {
    id: 1,
    slug: "wifi-baby-monitor-hd-camera", // must match the product in the backend
    ageGroups: ["0-6m", "6-12m", "1-3y"],
    description:
      "Keep an eye on your little one from anywhere. This WiFi baby monitor streams clear HD video to your phone, with night vision and two-way talk so you can soothe your baby from another room.",
    features: [
      "1080p HD live video on your phone",
      "Night vision for clear view in the dark",
      "Two-way talk to calm your baby",
      "Motion and sound alerts",
    ],
    specs: [
      { label: "Video", value: "1080p HD" },
      { label: "Connection", value: "2.4 GHz WiFi" },
      { label: "Power", value: "USB adapter" },
      { label: "In the box", value: "Camera, adapter, wall mount" },
    ],
    category: "Baby Monitors",
    name: "WiFi Baby Monitor with HD Camera",
    icon: "📹",
    rating: 4.8,
    reviews: "1,426",
    price: 4999,
    oldPrice: 6499,
    discount: "23% OFF",
    badge: "Bestseller",
    badgeColor: "pink",
    color: "pink",
  },
  {
    id: 2,
    slug: "bottle-warmer", // must match the product in the backend
    ageGroups: ["0-6m", "6-12m"],
    description:
      "Warm milk or formula evenly in minutes. The digital display lets you set the exact temperature, and it keeps the bottle warm until feeding time.",
    features: [
      "Warms milk evenly in a few minutes",
      "Digital temperature display",
      "Keep-warm mode for night feeds",
      "Fits most bottle sizes",
    ],
    specs: [
      { label: "Display", value: "Digital LED" },
      { label: "Modes", value: "Warm, keep warm, defrost" },
      { label: "Power", value: "220V plug" },
      { label: "In the box", value: "Warmer, bottle basket" },
    ],
    category: "Bottle Warmers",
    name: "Bottle Warmer (Fast & Safe)",
    icon: "🍼",
    rating: 4.7,
    reviews: "892",
    price: 2299,
    oldPrice: 2999,
    discount: "30% OFF",
    badge: "30% OFF",
    badgeColor: "pink",
    color: "peach",
  },
  {
    id: 3,
    slug: "uv-baby-bottle-sterilizer", // must match the product in the backend
    ageGroups: ["0-6m", "6-12m"],
    description:
      "Sterilize and dry bottles, pacifiers and small toys using UV light. No water or chemicals needed, and it doubles as a clean storage box.",
    features: [
      "UV-C light sterilization",
      "Built-in drying function",
      "Holds bottles, pacifiers and toys",
      "One-touch operation",
    ],
    specs: [
      { label: "Method", value: "UV-C light" },
      { label: "Capacity", value: "Up to 6 bottles" },
      { label: "Power", value: "220V plug" },
      { label: "In the box", value: "Sterilizer, rack, manual" },
    ],
    category: "Sterilizers",
    name: "UV Baby Bottle Sterilizer",
    icon: "🧴",
    rating: 4.9,
    reviews: "603",
    price: 3999,
    oldPrice: 4999,
    discount: "20% OFF",
    badge: "New",
    badgeColor: "green",
    color: "lavender",
  },
  {
    id: 4,
    slug: "electric-nasal-aspirator", // must match the product in the backend
    ageGroups: ["0-6m", "6-12m", "1-3y"],
    description:
      "Gently clear your baby's blocked nose in seconds. Soft silicone tips and adjustable suction levels make it comfortable and easy to use.",
    features: [
      "Electric suction, no mouth contact",
      "3 adjustable suction levels",
      "Soft, washable silicone tips",
      "Calming music mode",
    ],
    specs: [
      { label: "Suction levels", value: "3" },
      { label: "Tips", value: "2 silicone sizes" },
      { label: "Power", value: "Rechargeable, USB" },
      { label: "In the box", value: "Aspirator, 2 tips, cable" },
    ],
    category: "Nasal Aspirators",
    name: "Baby Nasal Aspirator (Electric)",
    icon: "💧",
    rating: 4.6,
    reviews: "370",
    price: 1999,
    oldPrice: 2499,
    discount: "20% OFF",
    badge: "Hot",
    badgeColor: "orange",
    color: "blue",
  },
  {
    id: 5,
    slug: "ergonomic-baby-carrier", // must match the product in the backend
    ageGroups: ["0-6m", "6-12m", "1-3y"],
    description:
      "Carry your baby comfortably with an ergonomic seat that supports healthy hip position. Padded straps spread the weight across your shoulders and back.",
    features: [
      "Ergonomic hip-friendly seat",
      "Padded shoulder straps and waist belt",
      "Multiple carrying positions",
      "Breathable fabric",
    ],
    specs: [
      { label: "Age", value: "4 to 36 months" },
      { label: "Max weight", value: "20 kg" },
      { label: "Fabric", value: "Breathable cotton blend" },
      { label: "In the box", value: "Carrier, hip seat" },
    ],
    category: "Baby Carriers",
    name: "Ergonomic Baby Carrier",
    icon: "👶",
    rating: 4.8,
    reviews: "521",
    price: 3499,
    oldPrice: 4299,
    discount: "19% OFF",
    color: "purple",
  },
  {
    id: 6,
    slug: "rechargeable-baby-night-lamp", // must match the product in the backend
    ageGroups: ["0-6m", "6-12m", "1-3y"],
    description:
      "A soft, squishy bunny night lamp with a warm glow that helps your baby settle to sleep. Tap to change brightness, and charge it with USB.",
    features: [
      "Soft, squeezable silicone body",
      "Tap to change brightness",
      "Warm glow for night feeds",
      "Rechargeable, no wires at night",
    ],
    specs: [
      { label: "Light", value: "Warm white, dimmable" },
      { label: "Battery", value: "Rechargeable" },
      { label: "Charging", value: "USB" },
      { label: "In the box", value: "Lamp, USB cable" },
    ],
    category: "Sleep Aids & Night Lights",
    name: "Baby Night Lamp (Rechargeable)",
    icon: "🐰",
    rating: 4.7,
    reviews: "718",
    price: 1299,
    oldPrice: 1799,
    discount: "28% OFF",
    color: "yellow",
  },
  {
    id: 7,
    slug: "leak-proof-feeding-cup", // must match the product in the backend
    ageGroups: ["6-12m", "1-3y"],
    description:
      "A leak-proof feeding cup with a soft spout and easy-grip handles, made for little hands learning to drink on their own.",
    features: [
      "Leak-proof lid",
      "Soft silicone spout",
      "Easy-grip handles",
      "Easy to clean",
    ],
    specs: [
      { label: "Capacity", value: "240 ml" },
      { label: "Age", value: "6 months +" },
      { label: "Parts", value: "Cup, lid, spout, handles" },
      { label: "Cleaning", value: "Hand wash" },
    ],
    category: "Feeding Gadgets",
    name: "Baby Feeding Cup (Leak Proof)",
    icon: "🥤",
    rating: 4.6,
    reviews: "428",
    price: 799,
    oldPrice: 1099,
    discount: "27% OFF",
    color: "sky",
  },
  {
    id: 8,
    slug: "electric-steam-sterilizer", // must match the product in the backend
    ageGroups: ["0-6m", "6-12m"],
    description:
      "Sterilize several bottles at once with steam. Fast and simple: add water, load the bottles and press start.",
    features: [
      "Steam sterilizes several bottles at once",
      "Automatic shut-off",
      "Large capacity",
      "Simple one-button start",
    ],
    specs: [
      { label: "Method", value: "Steam" },
      { label: "Capacity", value: "Up to 6 bottles" },
      { label: "Power", value: "220V plug" },
      { label: "In the box", value: "Sterilizer, rack, tongs" },
    ],
    category: "Sterilizers",
    name: "Electric Steam Sterilizer (Multi Bottle)",
    icon: "🍼",
    rating: 4.8,
    reviews: "312",
    price: 3199,
    oldPrice: 3999,
    discount: "20% OFF",
    color: "peach",
  },
  {
    id: 9,
    slug: "baby-safety-monitor-door-motion", // must match the product in the backend
    ageGroups: ["6-12m", "1-3y"],
    description:
      "Get alerted when a door, drawer or cabinet is opened. Easy-to-fit sensors help you keep curious little explorers safe around the house.",
    features: [
      "Door and motion sensors",
      "Loud alarm alert",
      "Easy stick-on fitting",
      "Battery powered",
    ],
    specs: [
      { label: "Sensors", value: "Door and motion" },
      { label: "Alert", value: "Alarm sound" },
      { label: "Power", value: "Batteries" },
      { label: "In the box", value: "Sensors, adhesive pads" },
    ],
    category: "Safety Gadgets",
    name: "Baby Safety Monitor (Door & Motion)",
    icon: "🛡️",
    rating: 4.5,
    reviews: "267",
    price: 1499,
    oldPrice: 1999,
    discount: "25% OFF",
    color: "cream",
  },
];

// "Shop by age" groups (same values as the backend).
export const ageGroups = [
  { value: "0-6m", label: "0–6 months", icon: "👶", color: "pink" },
  { value: "6-12m", label: "6–12 months", icon: "🧸", color: "peach" },
  { value: "1-3y", label: "1–3 years", icon: "🧒", color: "sky" },
];

export const formatPrice = (price) => `₹${price.toLocaleString("en-IN")}`;
