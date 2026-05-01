# Shopay - Self Checkout App

Shopay is a full-stack self-checkout application for retail stores. It lets shoppers scan products, pay through Razorpay Checkout, generate an exit QR, and get the purchase verified by a guard before leaving the store. The app also includes an admin portal for managing products, inventory, barcodes, and order history.

## Features

- Shopper, guard, and admin portals with role-based access.
- OTP login flow with optional Google authentication support.
- Product lookup through SKU entry and camera-based QR/barcode scanning.
- Cart management with quantity controls and stock validation.
- Razorpay Checkout integration with server-side payment signature verification.
- Exit QR generation after successful payment.
- Guard-side QR/token verification to prevent duplicate exits.
- Admin dashboard for inventory, product CRUD, barcode generation, and order history.
- MongoDB/Mongoose models for users, products, OTP codes, and orders.

## Tech Stack

- Next.js 16 App Router
- React 19
- TypeScript
- MongoDB and Mongoose
- Material UI
- Razorpay
- NextAuth
- Zod
- QR/barcode libraries

## Getting Started

Install dependencies:

```bash
npm install
```

Create a `.env.local` file using `.env.example` as a reference, then run:

```bash
npm run dev
```

Open:

```bash
http://localhost:3000
```

## Razorpay Test Setup

Checkout uses Razorpay Checkout. For test payments, add your Razorpay test keys:

```bash
RAZORPAY_KEY_ID=your_key_id
RAZORPAY_KEY_SECRET=your_key_secret
```

The app creates a Razorpay order on the server, opens Razorpay Checkout on the client, then verifies the returned payment signature before creating the final order and exit QR.

## Problems & Challenges Faced

1. **Separating three user flows without mixing permissions**

   The app has shopper, guard, and admin workspaces. A major challenge was making sure each role lands in the correct portal and cannot access another role's pages or API routes. This required a shared authorization layer instead of only hiding UI buttons.

2. **Making payment secure instead of only looking successful**

   The checkout flow could not simply trust the browser after payment. Razorpay returns a payment id, order id, and signature, so the backend had to verify the signature before marking an order as paid. This prevents fake client-side success responses from creating valid exit QR codes.

3. **Handling stock correctly during checkout**

   Stock validation had to happen at the final order creation step, not only when the shopper added an item to the cart. Otherwise, two shoppers could add the same low-stock product and both complete checkout. The backend checks availability again and decrements stock only after payment verification.

4. **Designing a real-world exit verification flow**

   After payment, the shopper receives an exit QR. The challenge was making that QR useful but not reusable forever. The order stores an exit token and status, and the guard verification flow marks it as used after scanning.

5. **Integrating camera scanning in a browser app**

   Browser camera scanning depends on permissions, device support, and scanner library behavior. The shopper and guard flows needed fallback text/token entry so the app remains usable even when camera access is unavailable.

6. **Generating valid barcodes for products**

   Product barcodes needed to be machine-readable and unique. The app uses EAN-13 generation with check digits and collision checks so admin-generated labels can be scanned reliably.

7. **Keeping the Razorpay popup usable inside a custom UI**

   Razorpay Checkout is a hosted widget, so its internal UI cannot be fully redesigned. The challenge was configuring the checkout options and styling the outer container/backdrop enough that it feels consistent with the app without breaking Razorpay's secure payment iframe.

## Project Structure

```text
src/app          Next.js pages and API routes
src/components   Shopper, guard, admin, and shared UI components
src/lib          Auth, env, payments, database, barcode, and helper utilities
src/models       Mongoose schemas
src/types        Shared TypeScript types
```

## Useful Scripts

```bash
npm run dev        # Start development server
npm run build      # Build production app
npm run start      # Start production server
npm run lint       # Run ESLint
npm run typecheck  # Run TypeScript checks
```

## Notes

This project is built as a portfolio-grade self-checkout prototype. Razorpay should be used in test mode during development, and live keys should only be used after proper production security review.
