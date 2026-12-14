import { useRef } from "react";
import { Link } from "react-router-dom";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";

import {
  ShieldCheck,
  Truck,
  RotateCcw,
  ArrowRight,
  Heart,
  Gift,
  Sparkles,
  Snowflake,
} from "lucide-react";

import "../Style/Hero.css";
import { useStoreConfig } from "../storeConfig";

// The Christmas look shows from 1 December to 1 January (India time),
// then the hero switches back to the everyday design by itself.
const isChristmasSeason = (now = new Date()) => {
  const [month, day] = now
    .toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" })
    .split("-")
    .slice(1)
    .map(Number);
  return month === 12 || (month === 1 && day <= 1);
};

const DEFAULT_TITLE = ["Smart Baby Gadgets", "for Happier & Safer", "Parenting"];
// The defaults in Admin → Settings (backend/services/settings.js).
const DEFAULT_BADGE = "Smart • Safe • Approved";
const DEFAULT_TEXT = "Discover innovative, safe and easy-to-use baby gadgets that make parenting simpler.";

const Hero = () => {
  const heroRef = useRef(null);
  const config = useStoreConfig();
  const festive = isChristmasSeason();

  // Admin → Settings → Website text wins over the built-in wording.
  const site = config?.site || {};
  const campaign = config?.campaign || null;
  // Only advertise what checkout really gives: the UPI discount (and the
  // campaign gift), and only when UPI payment is switched on.
  const upiOn = Boolean(config?.payment?.upi?.enabled);
  const offerPercent = upiOn ? (campaign?.percent ?? config.payment.upi.discountPercent ?? 0) : 0;
  const offerGift = upiOn && Boolean(campaign?.gift);

  // Text the admin changed wins; untouched defaults get the Christmas wording in season.
  const custom = (value, untouched) => (value && value !== untouched ? value : "");

  const titleLines = (site.heroTitle || "").split("\n").map((line) => line.trim()).filter(Boolean);
  const lines = titleLines.length ? titleLines : DEFAULT_TITLE;
  const badge =
    custom(site.heroBadge, DEFAULT_BADGE) || (festive ? "Christmas Special Offer" : site.heroBadge ?? DEFAULT_BADGE);
  const description =
    custom(site.heroText, DEFAULT_TEXT) ||
    (festive
      ? "Discover innovative, safe and easy-to-use baby gadgets that make parenting magical this Christmas."
      : DEFAULT_TEXT);
  const buttonText = custom(site.heroButton, "Shop Now") || (festive ? "Shop Christmas Offer" : "Shop Now");

  useGSAP(
    () => {
      const tl = gsap.timeline({
        defaults: { ease: "power3.out" },
      });

      tl.from(".hero-image", {
        opacity: 0,
        scale: 1.08,
        duration: 1.5,
      })
        .from(
          ".christmas-decoration",
          {
            opacity: 0,
            y: -20,
            stagger: 0.12,
            duration: 0.7,
          },
          "-=1",
        )
        .from(
          ".hero-badge",
          {
            y: 25,
            opacity: 0,
            duration: 0.7,
          },
          "-=0.8",
        )
        .from(
          ".hero-title-line",
          {
            y: 50,
            opacity: 0,
            stagger: 0.15,
            duration: 0.8,
          },
          "-=0.4",
        )
        .from(
          ".hero-description",
          {
            y: 20,
            opacity: 0,
            duration: 0.7,
          },
          "-=0.4",
        )
        .from(
          ".christmas-offer",
          {
            y: 30,
            opacity: 0,
            scale: 0.9,
            duration: 0.7,
          },
          "-=0.4",
        )
        // fromTo, not from: the button has a CSS transition, so when this
        // animation runs a second time (the page re-mounting) "from" would
        // read its half-faded opacity as the end value and leave it invisible.
        .fromTo(
          ".hero-button",
          { y: 20, opacity: 0, scale: 0.92 },
          {
            y: 0,
            opacity: 1,
            scale: 1,
            duration: 0.6,
            clearProps: "transform,opacity",
          },
          "-=0.3",
        )
        .from(
          ".hero-benefit",
          {
            y: 20,
            opacity: 0,
            stagger: 0.12,
            duration: 0.6,
          },
          "-=0.3",
        )
        .from(
          ".hero-dots",
          {
            opacity: 0,
            y: 10,
            duration: 0.5,
          },
          "-=0.3",
        );

      // Floating decorations
      gsap.to(".hero-floating-snow", {
        y: 25,
        rotation: 20,
        duration: 3,
        repeat: -1,
        yoyo: true,
        stagger: 0.5,
        ease: "sine.inOut",
      });

      // Floating gift
      gsap.to(".offer-gift-icon", {
        y: -8,
        rotation: 8,
        duration: 1.5,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });
    },
    { scope: heroRef },
  );

  const benefits = [
    {
      icon: ShieldCheck,
      title: "BPA Free",
      subtitle: "& Safe",
    },
    {
      icon: Truck,
      title: "Fast",
      subtitle: "Delivery",
    },
    {
      icon: RotateCcw,
      title: "Easy",
      subtitle: "Returns",
    },
  ];

  return (
    <section className={`hero-section christmas-hero${festive ? "" : " hero-everyday"}`} ref={heroRef}>
      {/* CHRISTMAS DECORATIONS */}
      {festive && (
        <>

      <div className="christmas-decoration christmas-top-left">
        <Snowflake size={35} />
      </div>

      <div className="christmas-decoration christmas-top-right">
        <Sparkles size={35} />
      </div>

      <div className="hero-floating-snow snow-one">❄</div>

      <div className="hero-floating-snow snow-two">✦</div>

      <div className="hero-floating-snow snow-three">❄</div>

      <div className="hero-floating-snow snow-four">✧</div>

      {/* CHRISTMAS LIGHTS */}

      <div className="christmas-lights">
        {Array.from({ length: 12 }).map((_, i) => (
          <span key={i} />
        ))}
      </div>
        </>
      )}

      {/* BABY IMAGE */}

      <div className="hero-visual">
        <img
          src={festive ? "/Hero/christmas-baby-hero.webp" : "/Hero/hero-baby.webp"}
          alt={festive ? "Happy baby celebrating Christmas with baby gadgets" : "Happy baby with baby gadgets"}
          className="hero-image"
          fetchPriority="high"
        />

        <div className="hero-image-overlay" />
      </div>

      {/* HERO CONTENT */}

      <div className="hero-container">
        <div className="hero-content">
          {/* CHRISTMAS BADGE */}

          {badge && (
            <div className="hero-badge">
              {festive && <span className="christmas-tree">🎄</span>}
              <span>{badge}</span>
            </div>
          )}

          {/* HEADING */}

          <h1 className="hero-heading">
            {lines.map((line, index) =>
              index === lines.length - 1 ? (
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

          <p className="hero-description">{description}</p>

          {/* CHRISTMAS OFFER */}

          {(offerPercent > 0 || offerGift) && (
          <div className="christmas-offer">
            <div className="offer-gift-icon">
              <Gift size={35} />
            </div>

            <div className="offer-content">
              <span className="offer-small">
                {festive ? "CHRISTMAS SALE" : "PREPAID OFFER"}
              </span>

              {offerPercent > 0 && (
                <div className="offer-discount">
                  EXTRA <strong>{offerPercent}%</strong> OFF
                </div>
              )}

              <div className="offer-extra">
                <Gift size={17} />
                {offerGift
                  ? "On UPI orders + FREE Surprise Gift"
                  : "On prepaid (UPI) orders"}
              </div>
            </div>

            <div className="offer-sparkle">✦</div>
          </div>
          )}

          {/* SHOP BUTTONS */}

          <div className="hero-actions">
            <Link to="/shop" className="hero-button">
              <span>{buttonText}</span>
              <ArrowRight size={21} />
            </Link>

            <Link to="/shop" className="hero-secondary-button">
              <Gift size={19} />
              <span>{festive ? "Explore Gifts" : "Explore All"}</span>
            </Link>
          </div>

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

      {/* BOTTOM CHRISTMAS MESSAGE */}

      {festive && (
        <div className="christmas-bottom-text">
          <Sparkles size={15} />
          <span>MAKE THIS CHRISTMAS EXTRA SPECIAL</span>
          <Sparkles size={15} />
        </div>
      )}
    </section>
  );
};

export default Hero;
