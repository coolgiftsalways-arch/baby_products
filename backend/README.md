# Mumma's Toddler backend

Express 5 + MongoDB (Mongoose) API for the store and the admin panel.

## Run locally

```bash
cd backend
cp .env.example .env   # fill in MONGO_URI, JWT_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD
npm install
npm run dev            # http://localhost:5000
```

In another terminal start the website (`cd frontend && npm install && npm run dev`).
Vite sends `/api` requests to the backend, so open http://localhost:5173/admin and sign in
with `ADMIN_EMAIL` / `ADMIN_PASSWORD`.

The 9 home-page products are added automatically the first time the server starts on an
empty database (`npm run seed` adds any that are missing later).

## Production (one server for website + API)

From the repository root: `npm run build`, then `npm start`. The backend serves
`frontend/dist` and the API from the same domain.

## What's optional

Only `MONGO_URI`, `JWT_SECRET`, `ADMIN_EMAIL` and `ADMIN_PASSWORD` are required. Everything
else switches itself off when its keys are missing:

| Feature | Settings |
| --- | --- |
| UPI / online payments | `RAZORPAY_*` (without them, only Cash on Delivery) |
| Order emails | `SMTP_*`, `MAIL_FROM`, `ORDER_ALERT_EMAIL` |
| Photo/video uploads to Cloudinary | `CLOUDINARY_*` (otherwise stored in MongoDB) |
| Courier booking | `SHIPROCKET_*`, `SHIPWAY_*` (`*_MODE=mock` to try without an account) |

## API overview

- Public: `GET /api/health`, `GET /api/store/config`, `GET /api/products`, `GET /api/products/:slug`,
  `POST /api/orders/quote`, `POST /api/orders/checkout`, `GET /api/orders/:orderNumber/tracking`,
  `POST /api/contact`, `POST /api/newsletter`, product reviews.
- Admin (`Authorization: Bearer <token>` from `POST /api/admin/login`): dashboard stats,
  orders (+ CSV export, status updates, shipping), products (+ reordering, media upload),
  coupons, customers, abandoned carts, reviews, subscribers, messages.
