# Kosa Ki Kala

Premium ethnic fashion e-commerce platform for authentic handcrafted Kosa silk sarees.

## Stack

- Next.js App Router
- TypeScript
- Tailwind CSS
- shadcn/ui
- Framer Motion
- Prisma
- PostgreSQL
- Auth.js / NextAuth
- Razorpay
- Cloudinary
- Zustand
- Zod

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Environment

Copy `.env.example` to `.env` and fill in local or hosted service values before running database migrations, authentication, payments, or uploads.

```bash
cp .env.example .env
```

## Validation

```bash
npm run lint
env DATABASE_URL=postgresql://user:password@localhost:5432/kosa_ki_kala npx prisma validate
npm run build
```

## Current Phase

Phase 1 is the project foundation:

- Next.js scaffold
- Tailwind/shadcn setup
- premium theme tokens
- base App Router folders
- Prisma schema
- integration stubs
- validation schemas
- Zustand stores
- deployment-ready environment template
