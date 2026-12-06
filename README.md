# Kosa Ki Kala

Premium ethnic fashion e-commerce platform for authentic handcrafted Kosa silk sarees.

## Stack

- Next.js 16 App Router
- TypeScript
- Tailwind CSS v4
- shadcn/ui + Base UI
- Framer Motion
- Prisma 6 + PostgreSQL
- Auth.js / NextAuth v4
- Razorpay
- Cloudinary
- Zustand v5
- Zod v4

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Environment

Copy `.env.example` to `.env` and fill in all values before running the app.

```bash
cp .env.example .env
```

Required environment variables:

| Variable                            | Description                               |
| ----------------------------------- | ----------------------------------------- |
| `DATABASE_URL`                      | PostgreSQL connection string              |
| `NEXTAUTH_SECRET`                   | Random secret for Auth.js                 |
| `NEXTAUTH_URL`                      | App base URL (e.g. http://localhost:3000) |
| `CLOUDINARY_CLOUD_NAME`             | Cloudinary cloud name                     |
| `CLOUDINARY_API_KEY`                | Cloudinary API key                        |
| `CLOUDINARY_API_SECRET`             | Cloudinary API secret (server only)       |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name (browser)           |
| `NEXT_PUBLIC_CLOUDINARY_API_KEY`    | Cloudinary API key (browser)              |
| `RAZORPAY_KEY_ID`                   | Razorpay key ID                           |
| `RAZORPAY_KEY_SECRET`               | Razorpay key secret                       |
| `NEXT_PUBLIC_RAZORPAY_KEY_ID`       | Razorpay key ID (browser)                 |
| `CRON_SECRET`                        | Protects the expired-order reconciliation endpoint |

## Database

```bash
# Run migrations
npm run db:migrate

# Generate Prisma client
npm run db:generate

# Seed admin user
npm run db:seed

# Deploy migrations (production)
npm run db:deploy
```

## Validation

```bash
npm run lint
npm test
npx tsc --noEmit
npx prisma validate
npm run build
```

## Build Progress

### Phase 1 — Project Foundation ✅

- Next.js scaffold with TypeScript
- Tailwind CSS + shadcn/ui setup
- Premium theme tokens
- Base App Router folder structure
- Prisma schema with all models
- Integration stubs (Cloudinary, Razorpay, Auth)
- Zod validation schemas
- Zustand stores
- Deployment-ready environment template

### Phase 2 — Database and Auth ✅

- PostgreSQL via Prisma
- Auth.js with admin-only login
- Protected admin routes via middleware
- Admin user seeding

### Phase 3 — Admin Product Management ✅

- Admin sidebar and mobile bottom navigation
- Dashboard metric cards
- Product list, create, edit, delete
- Product publish controls in the product form
- Prisma-backed server actions
- Zod validation on all product fields

### Phase 4 — Storefront UI ✅

- Boutique header and footer
- Animated hero section (Framer Motion)
- Featured products section
- Premium product cards
- `/sarees` collection page (database-backed)
- `/sarees/[slug]` product detail page
- Product and collection page metadata
- Animated section reveals and product card interactions

### Phase 5 — Cloudinary Image Uploads ✅

- Multi-image uploader and product gallery components exist
- Signed upload route restricts signatures to the product upload folder and admin sessions
- Product form integration saves image URLs, Cloudinary public IDs, alt text, and display order
- Uploads enforce file type, 10 MB per image, and eight images per saree
- Server-side product actions validate Cloudinary URLs and image metadata

### Phase 6 — Cart and Checkout ✅ Core flow verified

- Persisted guest cart with add, quantity, and remove controls
- Checkout form and order confirmation page
- Server recalculates order totals from current database prices
- Cart payload validation, live server-priced cart quotes, and stock reservations
- Buy Now adds the selected saree before opening checkout
- Shipping is complimentary on all orders and the payable total is shown before payment
- Reservation migration is applied; Prisma confirms the database schema is up to date
- Cart price refresh and totals were verified in the browser after migration

### Phase 7 — Razorpay Integration ✅ Test-mode purchase verified

- Checkout creates a server-priced Razorpay order and opens Razorpay Checkout
- Payment signatures are verified server-side before the cart is cleared
- Captured-payment webhooks are authenticated and cross-checked with Razorpay
- Payment confirmation is idempotent; stock is reserved during checkout and retained after verified payment
- Order confirmation reflects the actual payment state
- Webhook and scheduled stale-order reconciliation endpoints are implemented
- A successful local test-mode netbanking payment was verified after the current fixes
- Payment failure, dismissal, duplicate webhook, and lost-response recovery remain additional pre-launch checks
- Local payment testing requires Razorpay test-mode keys in `.env`; never use live keys for local testing

### Phase 8 — Order Management ✅ Core fulfillment verified

- Admin order overview with counts for payment, packing, shipping, and delivery queues
- Order list with status filtering, payment state, customer, item count, and total
- Order detail view with item images, delivery details, customer contact, and payment reference
- Protected fulfillment updates follow the order lifecycle and block fulfillment before payment confirmation
- Paid-order cancellation is held until refund handling is available, preventing a cancelled-but-unrefunded order state
- Unpaid cancellation releases any active stock reservation; paid orders can proceed through fulfillment statuses
- Authenticated admin order review and fulfillment flow were verified after the reservation migration

### Pre-launch purchase checks (before accepting live payments)

- Payment failure, dismissal, duplicate webhook delivery, and lost-response recovery should be exercised in Razorpay test mode.
- Keep custom image descriptions optional; the product name is the alt-text fallback, and products without uploads use the textile placeholder.
- Publish accurate delivery, cancellation, return/refund, and support policies before accepting live payments.

### Phase 9 — SEO and Performance ⏸️ Not started

### Phase 10 — Deployment 🔜

## Admin Access

Visit `/login` and sign in with the seeded admin credentials.
All `/admin` routes are protected and redirect to `/login` if unauthenticated.

## Image Uploads

The image uploader uses signed browser uploads. The signing endpoint only issues a signature to an authenticated admin and only for the `kosa-ki-kala/products/` folder. Product edits persist image URLs, public IDs, alt text, and order.

## Current Stage

The foundation, database/auth setup, admin product screens, storefront, Cloudinary uploads, and core cart/checkout/payment/order-management journey are implemented and manually verified in test mode. Phase 9 has not started. Production launch is not complete; payment-recovery edge cases, production credentials, webhook configuration, deployment, policy pages, and a production smoke test remain before launch.
