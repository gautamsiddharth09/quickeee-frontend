# Quickeee Frontend

React + Vite frontend for the **Quickeee** shopping assignment. It implements the full shopping flow: product listing, bag, coupons, checkout, and mock payment success/failure.

## Tech Stack

- React (Vite)
- JavaScript (ES6+)
- Tailwind CSS (v4 via `@tailwindcss/vite`)
- Redux Toolkit + React Redux
- React Router DOM
- Axios
- Lucide React
- React Hot Toast

## Features

- **Product listing**: 12 products, search, category filter, sort (price low-high, high-low, highest discount), variant selection, wishlist, add-to-bag, skeleton loading, empty state.
- **Shopping bag**: quantity update, remove with undo, change variant, move to wishlist, live price breakdown, free-delivery threshold message.
- **Coupons**: 6 coupons (flat/percent/shipping + one expired), available/unavailable sections, reason messages, manual code apply, copy code, terms expand/collapse, best-offer highlight, one-coupon rule.
- **Checkout**: saved address select/edit/add with validation, delivery slot, UPI/card/net banking/COD, card number formatting + brand detection + Luhn/expiry/CVV validation, COD limit (< 5000), processing state, double-submit guard.
- **Payment result**: success confirmation with order id/amount/method/date/items/address/ETA, receipt download, share, continue shopping (clears cart+coupon, preserves wishlist). Failure path: use UPI ID `fail@upi`.
- **State**: Redux Toolkit slices (`cart`, `coupon`, `wishlist`, `checkout`, `order`) with localStorage persistence for safe state (no card/CVV/UPI secrets).

## Folder Structure

```text
frontend/
├── public/
│   └── favicon.svg
├── src/
│   ├── app/               # Redux store
│   ├── components/
│   │   ├── common/        # Button, EmptyState, alerts, stepper
│   │   ├── layout/        # Header, Footer, Layout
│   │   ├── products/      # ProductCard, skeleton
│   │   └── checkout/      # AddressSection, PaymentSection
│   ├── data/              # Local fallback products/coupons
│   ├── features/          # Redux slices (cart/coupon/wishlist/checkout/order)
│   ├── pages/             # ProductListing, Bag, Coupons, Checkout, PaymentSuccess
│   ├── services/          # Axios API client
│   ├── utils/             # pricing engine, formatters, payment validation
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── .env.example
├── package.json
└── README.md
```

## Setup

```bash
cd frontend
npm install
```

Create `.env` (optional, defaults shown):

```env
VITE_API_URL=http://localhost:5000/api
```

## Run

```bash
npm run dev
```

App runs at `http://localhost:5173`.

## Build

```bash
npm run build
npm run preview
```

## Backend API Config

The frontend calls the backend using `VITE_API_URL` (see `src/services/api.js`). If the API is unavailable, the UI falls back to local product/coupon data and local mock order creation so the flow remains testable.

## Notes

- Prices are calculated by a single shared utility (`src/utils/pricing.js`).
- Delivery: free at Rs.999+; otherwise Rs.49.
- COD available only when payable amount is below Rs.5000.
- Mock payment only. No real gateway, no real card/UPI credentials stored.
- Footer on every screen: `Made with ❤️ by Gautam Kumar`.

## Deployment (Vercel/Netlify)

- Build command: `npm run build`
- Output directory: `dist`
- Environment variable: `VITE_API_URL=https://<your-backend>/api`
