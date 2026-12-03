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

### Phase 6 — Cart and Checkout ✅

- Persisted guest cart with add, quantity, and remove controls
- Checkout form and order confirmation page
- Server recalculates order totals from current database prices
- Cart payload validation and transactional stock reservation prevent overselling
- Manual browser checkout verified through order confirmation

### Phase 7 — Razorpay Integration ✅

- Checkout creates a server-priced Razorpay order and opens Razorpay Checkout
- Payment signatures are verified server-side before the cart is cleared
- Captured-payment webhooks are authenticated and cross-checked with Razorpay
- Payment confirmation is idempotent and stock is decremented only after verified payment
- Order confirmation reflects the actual payment state
- Local payment testing requires Razorpay test-mode keys in `.env`; never use live keys for local testing

### Phase 8 — Order Management ✅

- Admin order overview with counts for payment, packing, shipping, and delivery queues
- Order list with status filtering, payment state, customer, item count, and total
- Order detail view with item images, delivery details, customer contact, and payment reference
- Protected fulfillment updates follow the order lifecycle and block fulfillment before payment confirmation
- Paid-order cancellation is held until refund handling is available, preventing a cancelled-but-unrefunded order state

### Phase 9 — SEO and Performance 🔜

### Phase 10 — Deployment 🔜

## Admin Access

Visit `/login` and sign in with the seeded admin credentials.
All `/admin` routes are protected and redirect to `/login` if unauthenticated.

## Image Uploads

The image uploader uses signed browser uploads. The signing endpoint only issues a signature to an authenticated admin and only for the `kosa-ki-kala/products/` folder. Product edits persist image URLs, public IDs, alt text, and order.

## Current Stage

The project has completed the initial foundation, database/auth setup, admin product screens, storefront foundation, Phase 5 image uploads, Phase 6 cart/checkout, Phase 7 Razorpay integration, and Phase 8 order management. Next are SEO/performance and deployment. Production launch is not complete yet; Razorpay credentials, webhook configuration, deployment, and a production smoke test remain before launch.
