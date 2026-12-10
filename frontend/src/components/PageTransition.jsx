import { useRef } from "react";
import { useLocation } from "react-router-dom";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";

import "../Style/PageTransition.css";

// Plays a smooth GSAP animation every time the user moves to another page.
const PageTransition = ({ children }) => {
  const { pathname } = useLocation();

  const pageRef = useRef(null);
  const curtainRef = useRef(null);
  const lastPathRef = useRef(pathname);

  useGSAP(
    () => {
      const page = pageRef.current;
      const curtain = curtainRef.current;

      const reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      // First time the website opens: a simple fade in.
      if (lastPathRef.current === pathname) {
        gsap.fromTo(page, { opacity: 0 }, { opacity: 1, duration: 0.6 });
        return;
      }

      lastPathRef.current = pathname;

      if (reduceMotion) {
        gsap.fromTo(page, { opacity: 0 }, { opacity: 1, duration: 0.3 });
        return;
      }

      // New page: yellow curtain covers the screen, then slides up
      // and the new page rises in under it.
      gsap
        .timeline()
        .set(curtain, { yPercent: 0, autoAlpha: 1 })
        .set(page, { opacity: 0, y: 50 })
        .fromTo(
          ".page-curtain-logo",
          { scale: 0.5, rotate: -90, opacity: 0 },
          {
            scale: 1,
            rotate: 0,
            opacity: 1,
            duration: 0.35,
            ease: "back.out(2)",
          },
        )
        .to(
          curtain,
          {
            yPercent: -100,
            duration: 0.7,
            ease: "power4.inOut",
          },
          "+=0.05",
        )
        .to(
          page,
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
            ease: "power3.out",
            clearProps: "transform,opacity",
          },
          "-=0.45",
        )
        .set(curtain, { autoAlpha: 0 });
    },
    { dependencies: [pathname], scope: curtainRef },
  );

  return (
    <>
      <div className="page-curtain" ref={curtainRef} aria-hidden="true">
        <img
          src="/favicon.png"
          alt=""
          className="page-curtain-logo"
          width="70"
          height="70"
        />
      </div>

      <div className="page-transition" ref={pageRef}>
        {children}
      </div>
    </>
  );
};

export default PageTransition;
