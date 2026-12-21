import { Link } from "react-router-dom";
import {
  ArrowRight,
  ChevronRight,
  ShieldCheck,
  HeartHandshake,
  Truck,
  RotateCcw,
  Search,
  FlaskConical,
  PackageCheck,
  Smile,
} from "lucide-react";

import "../Style/About.css";
import { useCatalogue } from "../useCatalogue";

// Only facts the shop can stand behind: shoppers (and consumer law) take
// numbers on this page at their word.
const buildStats = (productCount) => [
  ...(productCount ? [{ value: `${productCount}`, label: "Hand-picked Gadgets" }] : []),
  { value: "COD", label: "Cash on Delivery" },
  { value: "7-Day", label: "Easy Returns" },
  { value: "Pan India", label: "Delivery" },
];

const values = [
  {
    icon: ShieldCheck,
    title: "Safety First",
    text: "We choose gadgets made with baby-safe materials and show clear age guidance on every product. If we wouldn't use it for our own child, we don't sell it.",
    color: "pink",
  },
  {
    icon: HeartHandshake,
    title: "Parent Focused",
    text: "We pick products that solve real everyday problems for parents, and explain them in plain language.",
    color: "lavender",
  },
  {
    icon: Truck,
    title: "Pan India Delivery",
    text: "Fast, carefully packed delivery to your doorstep, wherever you are in India.",
    color: "blue",
  },
  {
    icon: RotateCcw,
    title: "7-Day Easy Returns",
    text: "Not the right fit? Return it within 7 days, no stress and no long forms.",
    color: "yellow",
  },
];

const steps = [
  {
    icon: Search,
    title: "We Research",
    text: "We look for gadgets that solve real everyday problems for new parents.",
  },
  {
    icon: FlaskConical,
    title: "We Test",
    text: "Each product is checked for safety, quality and ease of use.",
  },
  {
    icon: PackageCheck,
    title: "We Deliver",
    text: "Approved products are packed with care and shipped to you quickly.",
  },
  {
    icon: Smile,
    title: "You Relax",
    text: "Our friendly support team is here whenever you need help.",
  },
];

const About = () => {
  const { products } = useCatalogue();
  const stats = buildStats(products.length);
  return (
    <main className="about-page">
      {/* BANNER */}
      <section className="about-banner">
        <div className="about-banner-inner">
          <div className="about-banner-text">
            <nav className="about-breadcrumb" aria-label="Breadcrumb">
              <Link to="/">Home</Link>
              <ChevronRight size={14} />
              <span>About Us</span>
            </nav>

            <span className="about-pill">Our Story 💛</span>

            <h1>
              Making Parenting <span>Simpler, Safer</span> &amp; Happier
            </h1>

            <p>
              Mumma's Toddler brings together smart, safe and easy-to-use baby
              gadgets so that every parent can spend less time worrying and more
              time enjoying the little moments.
            </p>

            <Link to="/shop" className="about-button">
              Explore Our Gadgets <ArrowRight size={18} />
            </Link>
          </div>

          <div className="about-banner-image">
            <img src="/Hero/hero-baby.webp" alt="Happy baby with baby gadgets" />
          </div>
        </div>
      </section>

      {/* STATS */}
      <section className="about-stats">
        {stats.map((stat) => (
          <div className="about-stat" key={stat.label}>
            <strong>{stat.value}</strong>
            <span>{stat.label}</span>
          </div>
        ))}
      </section>

      {/* STORY */}
      <section className="about-section about-story">
        <div className="about-story-card">
          <div className="about-story-emoji">👶🍼📹</div>
          <p>“Built by parents, for parents.”</p>
        </div>

        <div className="about-story-text">
          <h2>Why We Started</h2>
          <span className="about-underline"></span>

          <p>
            As new parents, we spent sleepless nights searching for baby
            products we could trust. Too many gadgets were confusing, unsafe or
            simply didn't work.
          </p>

          <p>
            So we started Mumma's Toddler, a one-stop shop where every product is
            hand-picked, checked and explained in plain language. From bath time
            to play time, we choose only what makes life easier for you and
            more fun for your little one.
          </p>

          <div className="about-mission">
            <strong>Our Mission</strong>
            <span>
              To help every Indian family find safe, smart and affordable baby
              essentials, all in one place.
            </span>
          </div>
        </div>
      </section>

      {/* VALUES */}
      <section className="about-section">
        <div className="about-heading">
          <h2>What We Stand For</h2>
          <span className="about-underline"></span>
        </div>

        <div className="about-values">
          {values.map((value) => {
            const Icon = value.icon;
            return (
              <div
                className={`about-value-card value-${value.color}`}
                key={value.title}
              >
                <div className="about-value-icon">
                  <Icon size={26} />
                </div>
                <h3>{value.title}</h3>
                <p>{value.text}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* HOW WE WORK */}
      <section className="about-section">
        <div className="about-heading">
          <h2>How We Pick Every Product</h2>
          <span className="about-underline"></span>
        </div>

        <div className="about-steps">
          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <div className="about-step" key={step.title}>
                <span className="about-step-number">0{index + 1}</span>
                <div className="about-step-icon">
                  <Icon size={24} />
                </div>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* CALL TO ACTION */}
      <section className="about-cta">
        <div>
          <h2>Ready to make parenting easier?</h2>
          <p>Cash on Delivery, 7-day easy returns and delivery across India.</p>
        </div>

        <Link to="/shop" className="about-button">
          Shop Now <ArrowRight size={18} />
        </Link>
      </section>
    </main>
  );
};

export default About;
