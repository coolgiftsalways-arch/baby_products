import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route, Outlet, Navigate } from "react-router-dom";

import Navbar from "./components/Navbar";
import SmoothScroll from "./components/SmoothScroll";
import PageTransition from "./components/PageTransition";
import Footer from "./components/Footer";
import WhatsAppButton from "./components/WhatsAppButton";
import AnnouncementBar from "./components/AnnouncementBar";

import Home from "./pages/Home";
import Shop from "./pages/Shop";
import About from "./pages/About";
import TrackOrder from "./pages/TrackOrder";
import ProductDetail from "./pages/ProductDetail";

const Cart = lazy(() => import("./pages/Cart"));
const Checkout = lazy(() => import("./pages/Checkout"));
const OrderResult = lazy(() => import("./pages/OrderResult"));
const Contact = lazy(() => import("./pages/Contact"));
const InfoPage = lazy(() => import("./pages/InfoPage"));
const NotFound = lazy(() => import("./pages/NotFound"));

// The admin panel is loaded only when someone opens /admin.
const AdminLayout = lazy(() => import("./Admin/AdminLayout"));
const AdminLogin = lazy(() => import("./Admin/AdminLogin"));
const AdminDashboard = lazy(() => import("./Admin/AdminDashboard"));
const AdminOrders = lazy(() => import("./Admin/AdminOrders"));
const AdminProducts = lazy(() => import("./Admin/AdminProducts"));
const AdminCoupons = lazy(() => import("./Admin/AdminCoupons"));
const AdminReviews = lazy(() => import("./Admin/AdminReviews"));
const AdminAbandoned = lazy(() => import("./Admin/AdminAbandoned"));
const AdminCustomers = lazy(() => import("./Admin/AdminCustomers"));
const AdminHomepage = lazy(() => import("./Admin/AdminHomepage"));
const AdminStockAlerts = lazy(() => import("./Admin/AdminStockAlerts"));
const AdminSettings = lazy(() => import("./Admin/AdminSettings"));

// Public website: navbar, smooth scrolling, page animation and footer.
function SiteLayout() {
  return (
    <>
      <SmoothScroll />
      <AnnouncementBar />
      <Navbar />

      <PageTransition>
        <Outlet />
      </PageTransition>

      <Footer />
      <WhatsAppButton />
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<div className="route-loading" aria-busy="true" />}>
        <Routes>
          {/* PUBLIC WEBSITE ROUTES */}
          <Route element={<SiteLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/shop" element={<Shop />} />
            <Route path="/about" element={<About />} />
            <Route path="/track-order" element={<TrackOrder />} />
            <Route path="/product/:id" element={<ProductDetail />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/order-success" element={<OrderResult success />} />
            <Route path="/order-failed" element={<OrderResult />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/faq" element={<InfoPage page="faq" key="faq" />} />
            <Route path="/shipping-policy" element={<InfoPage page="shipping-policy" key="shipping-policy" />} />
            <Route path="/returns" element={<InfoPage page="returns" key="returns" />} />
            <Route path="/refund-policy" element={<Navigate to="/returns" replace />} />
            <Route path="/cancellation-policy" element={<InfoPage page="cancellation-policy" key="cancellation-policy" />} />
            <Route path="/privacy-policy" element={<InfoPage page="privacy-policy" key="privacy-policy" />} />
            <Route path="/terms" element={<InfoPage page="terms" key="terms" />} />
            <Route path="*" element={<NotFound />} />
          </Route>

          {/* ADMIN ROUTES */}
          <Route path="/admin/login" element={<AdminLogin />} />

          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path="orders" element={<AdminOrders />} />
            <Route path="products" element={<AdminProducts />} />
            <Route path="coupons" element={<AdminCoupons />} />
            <Route path="abandoned" element={<AdminAbandoned />} />
            <Route path="reviews" element={<AdminReviews />} />
            <Route path="customers" element={<AdminCustomers />} />
            <Route path="homepage" element={<AdminHomepage />} />
            <Route path="stock-alerts" element={<AdminStockAlerts />} />
            <Route path="settings" element={<AdminSettings />} />
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;
