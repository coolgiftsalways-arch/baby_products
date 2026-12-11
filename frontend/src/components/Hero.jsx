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

const Hero = () => {
  const heroRef = useRef(null);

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
        .from(
          ".hero-button",
          {
            y: 20,
            opacity: 0,
            scale: 0.92,
            duration: 0.6,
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
    <section className="hero-section christmas-hero" ref={heroRef}>
      {/* CHRISTMAS DECORATIONS */}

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

      {/* BABY IMAGE */}

      <div className="hero-visual">
        <img
          src="/Hero/christmas-baby-hero.png"
          alt="Happy baby celebrating Christmas with baby gadgets"
          className="hero-image"
          fetchPriority="high"
        />

        <div className="hero-image-overlay" />
      </div>

      {/* HERO CONTENT */}

      <div className="hero-container">
        <div className="hero-content">
          {/* CHRISTMAS BADGE */}

          <div className="hero-badge">
            <span className="christmas-tree">🎄</span>
            <span>Christmas Special Offer</span>
          </div>

          {/* HEADING */}

          <h1 className="hero-heading">
            <span className="hero-title-line">Smart Baby Toy's</span>

            <span className="hero-title-line">for Happier &amp; Safer</span>

            <span className="hero-title-line hero-last-line">
              Parenting
              <Heart className="hero-heart" />
            </span>
          </h1>

          {/* DESCRIPTION */}

          <p className="hero-description">
            Discover innovative, safe and easy-to-use baby gadgets that make
            parenting magical this Christmas.
          </p>

          {/* CHRISTMAS OFFER */}

          <div className="christmas-offer">
            <div className="offer-gift-icon">
              <Gift size={35} />
            </div>

            <div className="offer-content">
              <span className="offer-small">CHRISTMAS MEGA SALE</span>

              <div className="offer-discount">
                FLAT <strong>30%</strong> OFF
              </div>

              <div className="offer-extra">
                <Gift size={17} />
                FREE Surprise Gift on Prepaid Orders
              </div>
            </div>

            <div className="offer-sparkle">✦</div>
          </div>

          {/* SHOP BUTTONS */}

          <div className="hero-actions">
            <Link to="/shop" className="hero-button">
              <span>Shop Christmas Offer</span>
              <ArrowRight size={21} />
            </Link>

            <Link to="/shop" className="hero-secondary-button">
              <Gift size={19} />
              <span>Explore Gifts</span>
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

      <div className="christmas-bottom-text">
        <Sparkles size={15} />
        <span>MAKE THIS CHRISTMAS EXTRA SPECIAL</span>
        <Sparkles size={15} />
      </div>
    </section>
  );
};

export default Hero;
