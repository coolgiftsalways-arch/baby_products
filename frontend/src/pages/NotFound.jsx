import { Link } from "react-router-dom";

import "../Style/InfoPage.css";
import { InfoBanner } from "./InfoPage";

// Any address the site doesn't know.
export default function NotFound() {
  return (
    <main className="info-page">
      <InfoBanner title="Page not found" intro="Sorry, we couldn't find that page." />

      <div className="info-body">
        <div className="info-card info-notfound">
          <div className="info-emoji" aria-hidden="true">🧸</div>
          <p>The link may be old, or the page may have moved.</p>
          <div className="info-related">
            <Link to="/" className="info-button">Go to Home</Link>
            <Link to="/shop">Shop All Products</Link>
            <Link to="/track-order">Track Order</Link>
            <Link to="/contact">Contact Us</Link>
          </div>
        </div>
      </div>
    </main>
  );
}
