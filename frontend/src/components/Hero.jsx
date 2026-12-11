import { useRef } from "react";
import { Link } from "react-router-dom";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";

import { ShieldCheck, Truck, RotateCcw, ArrowRight, Heart } from "lucide-react";

import "../Style/Hero.css";
import { useStoreConfig } from "../storeConfig";

// Shown until the settings load (and if the server can't be reached).
const DEFAULT_TEXT = {
  heroBadge: "Smart • Safe • Approved",
  heroTitle: "Smart Baby Gadgets\nfor Happier & Safer\nParenting",
  heroText: "Discover innovative, safe and easy-to-use baby gadgets that make parenting simpler.",
  heroButton: "Shop Now",
};

const Hero = () => {
  const heroRef = useRef(null);
  // Text from Admin → Settings → Home page banner.
  const config = useStoreConfig();
  const text = { ...DEFAULT_TEXT, ...(config?.site || {}) };
  const badgeWords = text.heroBadge.split("•").map((word) => word.trim()).filter(Boolean);
  const titleLines = text.heroTitle.split("\n").filter(Boolean);

  useGSAP(
    () => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

      tl.from(".hero-image", {
        opacity: 0,
        scale: 1.06,
        duration: 1.4,
      })
        .from(".hero-badge", { y: 25, opacity: 0, duration: 0.7 }, "-=1.1")
        .from(
          ".hero-title-line",
          { y: 50, opacity: 0, stagger: 0.15, duration: 0.8 },
          "-=0.4",
        )
        .from(
          ".hero-description",
          { y: 20, opacity: 0, duration: 0.7 },
          "-=0.4",
        )
        .from(
          ".hero-button",
          { y: 20, opacity: 0, scale: 0.92, duration: 0.6 },
          "-=0.35",
        )
        .from(
          ".hero-benefit",
          { y: 20, opacity: 0, stagger: 0.12, duration: 0.6 },
          "-=0.3",
        )
        .from(".hero-dots", { opacity: 0, y: 10, duration: 0.5 }, "-=0.3");
    },
    { scope: heroRef },
  );

  const benefits = [
    { icon: ShieldCheck, title: "BPA Free", subtitle: "& Safe" },
    { icon: Truck, title: "Fast", subtitle: "Delivery" },
    { icon: RotateCcw, title: "Easy", subtitle: "Returns" },
  ];

  return (
    <section className="hero-section" ref={heroRef}>
      {/* RIGHT IMAGE (full-bleed background photo) */}
      <div className="hero-visual">
        <img
          src="/Hero/hero-baby.png"
          alt="Happy baby with smart baby gadgets"
          className="hero-image"
          fetchPriority="high"
        />
      </div>

      <div className="hero-container">
        <div className="hero-content">
          {/* BADGE */}
          {badgeWords.length > 0 && (
            <div className="hero-badge">
              {badgeWords.map((word, index) => (
                <span key={word + index} style={{ display: "contents" }}>
                  {index > 0 && <span className="badge-dot">•</span>}
                  <span>{word}</span>
                </span>
              ))}
            </div>
          )}

          {/* HEADING */}
          <h1 className="hero-heading">
            {titleLines.map((line, index) =>
              index === titleLines.length - 1 ? (
                <span className="hero-title-line hero-last-line" key={index}>
                  {line}
                  <Heart className="hero-heart" />
                </span>
              ) : (
                <span className="hero-title-line" key={index}>
                  {line}
                </span>
              ),
            )}
          </h1>

          {/* DESCRIPTION */}
          <p className="hero-description">
            {text.heroText}
          </p>

          {/* SHOP BUTTON */}
          <Link to="/shop" className="hero-button">
            <span>{text.heroButton}</span>
            <ArrowRight size={22} strokeWidth={2.6} />
          </Link>

          {/* BENEFITS */}
          <div className="hero-benefits">
            {benefits.map(({ icon: Icon, title, subtitle }) => (
              <div className="hero-benefit" key={title}>
                <div className="benefit-icon">
                  <Icon strokeWidth={1.9} />
                </div>
                <div className="benefit-text">
                  <strong>{title}</strong>
                  <span>{subtitle}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* SLIDER DOTS */}
      <div className="hero-dots" aria-hidden="true">
        <span className="hero-dot active" />
        <span className="hero-dot" />
        <span className="hero-dot" />
        <span className="hero-dot" />
      </div>
    </section>
  );
};

export default Hero;
