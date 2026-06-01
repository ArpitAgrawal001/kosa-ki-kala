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
- Publish/unpublish toggle
- Prisma-backed server actions
- Zod validation on all product fields

### Phase 4 — Storefront UI ✅

- Boutique header and footer
- Animated hero section (Framer Motion)
- Featured products section
- Premium product cards
- `/sarees` collection page (database-backed)
- `/sarees/[slug]` product detail page
- SEO metadata on all storefront pages

### Phase 5 — Cloudinary Image Uploads ✅

- Signed upload endpoint (API secret stays server-side)
- Multi-image uploader with drag-to-reorder
- Alt text support per image
- Images namespaced under `kosa-ki-kala/products/` in Cloudinary
- Storefront product gallery with thumbnails and prev/next navigation

### Phase 6 — Cart and Checkout 🔜

### Phase 7 — Razorpay Integration 🔜

### Phase 8 — Order Management 🔜

### Phase 9 — SEO and Performance 🔜

### Phase 10 — Deployment 🔜

## Admin Access

Visit `/login` and sign in with the seeded admin credentials.
All `/admin` routes are protected and redirect to `/login` if unauthenticated.

## Image Uploads

Product images are uploaded directly to Cloudinary from the browser using signed requests. The API secret never leaves the server. All saree images are stored under the `kosa-ki-kala/products/` folder in your Cloudinary account.
