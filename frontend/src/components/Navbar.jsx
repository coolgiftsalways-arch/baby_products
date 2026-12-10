import { useState, useRef, useEffect } from "react";
import { NavLink, Link } from "react-router-dom";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";

import { Baby, ShoppingCart, Menu, X, ArrowRight, Check } from "lucide-react";

import "../Style/Navbar.css";

import { CART_EVENT, getCartCount } from "../utils/cart";

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const navbarRef = useRef(null);

  const cartRef = useRef(null);
  const toastRef = useRef(null);

  const [cartCount, setCartCount] = useState(getCartCount);
  const [toastText, setToastText] = useState("");

  // Update the count and play the GSAP animation whenever the cart changes.
  useEffect(() => {
    const cartButton = cartRef.current;

    const bounceCart = () => {
      gsap.fromTo(
        cartButton,
        { rotate: 0, scale: 1 },
        {
          keyframes: [
            { rotate: -14, scale: 1.18, duration: 0.12 },
            { rotate: 12, duration: 0.12 },
            { rotate: -8, duration: 0.1 },
            { rotate: 0, scale: 1, duration: 0.25, ease: "back.out(3)" },
          ],
        },
      );

      gsap.fromTo(
        cartButton.querySelector(".cart-count"),
        { scale: 0.4 },
        { scale: 1, duration: 0.6, ease: "elastic.out(1.2, 0.4)" },
      );
    };

    const showToast = (name) => {
      setToastText(`${name} added to cart`);

      gsap.killTweensOf(toastRef.current);
      gsap
        .timeline()
        .fromTo(
          toastRef.current,
          { y: -20, opacity: 0, scale: 0.9 },
          { y: 0, opacity: 1, scale: 1, duration: 0.4, ease: "back.out(2)" },
        )
        .to(toastRef.current, {
          y: -20,
          opacity: 0,
          duration: 0.3,
          delay: 1.8,
          ease: "power2.in",
        });
    };

    const flyToCart = (icon, sourceElement, onDone) => {
      const start = sourceElement.getBoundingClientRect();
      const end = cartButton.getBoundingClientRect();

      const flyer = document.createElement("div");
      flyer.className = "cart-flyer";
      flyer.textContent = icon;
      document.body.appendChild(flyer);

      const startX = start.left + start.width / 2 - 24;
      const startY = start.top + start.height / 2 - 24;
      const endX = end.left + end.width / 2 - 24;
      const endY = end.top + end.height / 2 - 24;

      // Highest point of the jump, kept inside the screen.
      const peakY = Math.max(endY + 60, Math.min(startY, endY) - 120);

      gsap.set(flyer, { x: startX, y: startY, scale: 0.4, opacity: 0 });

      gsap
        .timeline({
          onComplete: () => {
            flyer.remove();
            onDone();
          },
        })
        .to(flyer, {
          scale: 1.3,
          opacity: 1,
          duration: 0.2,
          ease: "back.out(3)",
        })
        .to(flyer, { x: endX, duration: 0.75, ease: "power1.inOut" }, ">")
        .to(
          flyer,
          {
            keyframes: [
              { y: peakY, duration: 0.35, ease: "power2.out" },
              { y: endY, duration: 0.4, ease: "power2.in" },
            ],
          },
          "<",
        )
        .to(flyer, { scale: 0.3, opacity: 0.4, duration: 0.25 }, "-=0.25");
    };

    const handleCartUpdate = (event) => {
      const { product, sourceElement } = event.detail || {};

      const finish = () => {
        setCartCount(getCartCount());
        bounceCart();
      };

      if (product && sourceElement && cartButton.offsetParent !== null) {
        flyToCart(product.icon, sourceElement, finish);
      } else {
        finish();
      }

      if (product) showToast(product.name);
    };

    // Keep the count right if the cart changes in another browser tab.
    const handleStorage = () => setCartCount(getCartCount());

    window.addEventListener(CART_EVENT, handleCartUpdate);
    window.addEventListener("storage", handleStorage);

    return () => {
      window.removeEventListener(CART_EVENT, handleCartUpdate);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  useGSAP(
    () => {
      gsap.from(".navbar-inner", {
        y: -30,
        opacity: 0,
        duration: 0.8,
        ease: "power3.out",
      });
    },
    { scope: navbarRef },
  );

  const navLinks = [
    { name: "Home", path: "/" },
    { name: "Shop", path: "/shop" },
    { name: "About", path: "/about" },
    { name: "Track Order", path: "/track-order" },
  ];

  const closeMenu = () => {
    setMenuOpen(false);
  };

  return (
    <header className="navbar-wrapper" ref={navbarRef}>
      <nav className="navbar-inner">
        {/* LOGO */}
        <Link to="/" className="navbar-logo" onClick={closeMenu}>
          <div className="navbar-logo-icon">
            <Baby size={31} strokeWidth={2.2} />
          </div>

          <div className="navbar-logo-text">
            <span className="navbar-brand">BabyGadgete</span>
            <span className="navbar-tagline">
              Baby Gadgets & Smart Essentials
            </span>
          </div>
        </Link>

        {/* DESKTOP NAVIGATION */}
        <div className="navbar-links">
          {navLinks.map((link) => (
            <NavLink
              key={link.name}
              to={link.path}
              end={link.path === "/"}
              className={({ isActive }) =>
                `navbar-link ${isActive ? "active" : ""}`
              }
            >
              {link.name}
            </NavLink>
          ))}
        </div>

        {/* RIGHT ACTIONS */}
        <div className="navbar-actions">
          {/* CART */}
          <Link
            to="/cart"
            ref={cartRef}
            className="navbar-icon-button cart-button"
            aria-label="Shopping cart"
          >
            <ShoppingCart size={25} strokeWidth={1.9} />
            <span className="cart-count">{cartCount}</span>
          </Link>

          {/* MOBILE MENU */}
          <button
            className="mobile-menu-button"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle navigation"
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={25} /> : <Menu size={25} />}
          </button>
        </div>
      </nav>

      {/* ADD TO CART TOAST */}
      <div
        className="cart-toast"
        ref={toastRef}
        role="status"
        aria-live="polite"
      >
        <span className="cart-toast-icon">
          <Check size={15} strokeWidth={3} />
        </span>
        {toastText}
      </div>

      {/* MOBILE NAVIGATION */}
      <div
        className={`mobile-navigation ${
          menuOpen ? "mobile-navigation-open" : ""
        }`}
      >
        <div className="mobile-navigation-header">
          <span>Explore BabyGadgete</span>
          <ArrowRight size={19} />
        </div>

        <div className="mobile-navigation-links">
          {navLinks.map((link) => (
            <NavLink
              key={link.name}
              to={link.path}
              end={link.path === "/"}
              onClick={closeMenu}
              className={({ isActive }) =>
                `mobile-nav-link ${isActive ? "active" : ""}`
              }
            >
              {link.name}
              <ArrowRight size={17} />
            </NavLink>
          ))}
        </div>

        <div className="mobile-navigation-footer">
          <Link to="/cart" onClick={closeMenu}>
            <ShoppingCart size={19} />
            My Cart ({cartCount})
          </Link>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
