
import { useState, useRef } from "react";
import { NavLink, Link } from "react-router-dom";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";

import {
  Baby,
  ShoppingCart,
  Menu,
  X,
  ArrowRight,
} from "lucide-react";

import "../Style/Navbar.css";

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const navbarRef = useRef(null);

  const cartCount = 0;

  useGSAP(
    () => {
      gsap.from(".navbar-inner", {
        y: -30,
        opacity: 0,
        duration: 0.8,
        ease: "power3.out",
      });
    },
    { scope: navbarRef }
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
