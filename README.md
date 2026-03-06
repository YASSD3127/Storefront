# Storefront — Full-Stack E-commerce Platform

A production-ready, full-stack e-commerce platform built with **Next.js 15**, **TypeScript**, **Tailwind CSS**, **Prisma**, and **PostgreSQL**. Supports a consumer storefront, admin dashboard, and offline-to-online inventory sync.

---

## Table of Contents
1. [Tech Stack](#tech-stack)
2. [Project Structure](#project-structure)
3. [Prerequisites](#prerequisites)
4. [Setup & Installation](#setup--installation)
5. [Environment Variables](#environment-variables)
6. [Database Setup](#database-setup)
7. [Running the App](#running-the-app)
8. [Default Accounts](#default-accounts)
9. [Key Features & Pages](#key-features--pages)
10. [API Routes](#api-routes)
11. [Deployment](#deployment)
12. [Development Roadmap](#development-roadmap)

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 15 (App Router, React Server Components) |
| Language | TypeScript |
| Styling | Tailwind CSS + shadcn/ui design tokens |
| State | TanStack Query (server state) + Zustand (cart) |
| Forms | React Hook Form + Zod validation |
| ORM | Prisma |
| Database | PostgreSQL |
| Cache | Redis (ioredis) |
| Auth | NextAuth (Auth.js) v5 — email/password |
| Payments | Stripe |
| File Storage | AWS S3 / Cloudflare R2 |
| Deployment | Vercel (frontend) + Railway/Render (DB + Redis) |

---

## Project Structure

```
storefront/
├── prisma/
│   ├── schema.prisma          # Full data model
│   └── seed.ts                # Demo seed data
├── src/
│   ├── app/
│   │   ├── (consumer)/        # Public-facing storefront
│   │   │   ├── page.tsx       # Home page
│   │   │   ├── login/         # Auth pages
│   │   │   ├── category/[slug]/  # Category listing
│   │   │   ├── product/[slug]/   # Product detail
│   │   │   ├── cart/          # Shopping cart
│   │   │   ├── checkout/      # Checkout flow
│   │   │   └── account/       # Customer account area
│   │   ├── (admin)/           # Admin dashboard (role-guarded)
│   │   │   └── admin/
│   │   │       ├── dashboard/ # KPIs and recent activity
│   │   │       ├── products/  # Products CRUD
│   │   │       ├── inventory/ # Stock management
│   │   │       ├── orders/    # Order management
│   │   │       ├── customers/ # Customer management
│   │   │       ├── promotions/# Promo codes
│   │   │       └── settings/  # Store settings
│   │   └── api/               # REST API routes
│   │       ├── auth/          # NextAuth handlers
│   │       ├── products/      # Products CRUD
│   │       ├── orders/        # Order creation
│   │       ├── checkout/      # Payment intents
│   │       └── inventory/     # Stock adjustments
│   ├── components/
│   │   ├── consumer/          # Storefront UI
│   │   │   ├── layout/        # Header, Footer, Hero
│   │   │   └── product/       # ProductCard, AddToCart
│   │   ├── admin/             # Admin UI
│   │   │   └── layout/        # Sidebar, TopBar
│   │   └── shared/            # Providers, shared components
│   ├── hooks/
│   │   └── useCartStore.ts    # Zustand cart store
│   ├── lib/
│   │   ├── prisma.ts          # Prisma client singleton
│   │   ├── auth.ts            # NextAuth config
│   │   ├── stripe.ts          # Stripe helpers
│   │   ├── redis.ts           # Redis client + cache helpers
│   │   └── utils.ts           # Formatters, helpers
│   ├── styles/
│   │   └── globals.css        # Global styles, design tokens
│   └── types/
│       └── index.ts           # Shared TypeScript types
├── .env.example               # Environment variable template
├── next.config.ts
├── tailwind.config.ts
└── tsconfig.json
```

---

## Prerequisites

Make sure you have the following installed:

- **Node.js** v20+ → https://nodejs.org
- **npm** v10+ (comes with Node) or **yarn** / **pnpm**
- **PostgreSQL** v15+ → https://www.postgresql.org/download/
- **Redis** v7+ → https://redis.io/docs/install/ (or use Docker)
- **Git** → https://git-scm.com

Optional but recommended:
- **Docker Desktop** → https://www.docker.com/products/docker-desktop (to run Postgres + Redis easily)

---

## Setup & Installation

### Step 1 — Clone or download the project

```bash
# If using git
git clone <your-repo-url> storefront
cd storefront

# Or if you have the folder already
cd storefront
```

### Step 2 — Install dependencies

```bash
npm install
```

### Step 3 — Set up environment variables

```bash
cp .env.example .env
```

Then open `.env` and fill in your values (see [Environment Variables](#environment-variables) section below).

### Step 4 — Start PostgreSQL and Redis

**Option A — Docker (easiest):**

```bash
# Start Postgres
docker run -d \
  --name storefront-postgres \
  -e POSTGRES_USER=storefront \
  -e POSTGRES_PASSWORD=storefront \
  -e POSTGRES_DB=storefront \
  -p 5432:5432 \
  postgres:15-alpine

# Start Redis
docker run -d \
  --name storefront-redis \
  -p 6379:6379 \
  redis:7-alpine
```

Your `DATABASE_URL` would then be:
```
DATABASE_URL="postgresql://storefront:storefront@localhost:5432/storefront?schema=public"
```

**Option B — Local installations:**
Use whatever connection string matches your local Postgres setup.

### Step 5 — Set up the database

```bash
# Generate the Prisma client
npm run db:generate

# Push schema to the database (creates all tables)
npm run db:push

# Seed with demo data
npm run db:seed
```

### Step 6 — Run the development server

```bash
npm run dev
```

The app will be at **http://localhost:3000**

---

## Environment Variables

Copy `.env.example` to `.env` and fill in:

```env
# REQUIRED
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/storefront"
NEXTAUTH_SECRET="run: openssl rand -base64 32"
NEXTAUTH_URL="http://localhost:3000"

# Stripe (required for checkout)
STRIPE_SECRET_KEY="sk_test_..."
STRIPE_PUBLISHABLE_KEY="pk_test_..."
STRIPE_WEBHOOK_SECRET="whsec_..."

# Redis (required for caching)
REDIS_URL="redis://localhost:6379"

# S3 / File storage (required for image uploads)
S3_BUCKET_NAME="storefront-assets"
S3_REGION="us-east-1"
AWS_ACCESS_KEY_ID="..."
AWS_SECRET_ACCESS_KEY="..."

# Public (exposed to browser)
NEXT_PUBLIC_APP_URL="http://localhost:3000"
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY="pk_test_..."
```

### Getting Stripe keys

1. Sign up at https://stripe.com
2. Go to **Developers → API keys**
3. Copy your test keys (`sk_test_...` and `pk_test_...`)
4. For webhooks: run `stripe listen --forward-to localhost:3000/api/stripe/webhook` and copy the signing secret

### Generating NEXTAUTH_SECRET

```bash
openssl rand -base64 32
```

---

## Database Setup

### Available commands

```bash
# Generate Prisma client after schema changes
npm run db:generate

# Push schema changes to DB without migration files (dev only)
npm run db:push

# Create a migration file + apply it (production-safe)
npm run db:migrate

# Open the Prisma visual database browser
npm run db:studio

# Re-run seed data
npm run db:seed
```

### Viewing/editing data

```bash
npm run db:studio
```

This opens **Prisma Studio** at http://localhost:5555 — a visual editor for your database.

---

## Running the App

### Development

```bash
npm run dev
```

### Production build

```bash
npm run build
npm run start
```

### Linting

```bash
npm run lint
```

---

## Default Accounts

After running `npm run db:seed`:

| Role | Email | Password |
|---|---|---|
| Admin | admin@storefront.com | admin123 |
| Customer | customer@example.com | customer123 |

**Change these passwords before deploying to production!**

---

## Key Features & Pages

### Consumer Storefront

| URL | Description |
|---|---|
| `/` | Home — hero banner, featured categories, featured products, store info |
| `/category/[slug]` | Product listing with filters and sorting |
| `/product/[slug]` | Product detail — gallery, variants, reviews, add to cart |
| `/cart` | Shopping cart with quantity controls and promo code |
| `/checkout` | Multi-step checkout with Stripe payment |
| `/account` | Customer dashboard |
| `/account/orders` | Order history |
| `/login` | Sign in page |

### Admin Dashboard

| URL | Description |
|---|---|
| `/admin/dashboard` | KPIs, recent orders, low stock alerts |
| `/admin/products` | Products list with search, filter, pagination |
| `/admin/products/new` | Create product form |
| `/admin/products/[id]` | Edit product |
| `/admin/inventory` | Stock levels, adjustments, recent changes |
| `/admin/orders` | All orders with status filtering |
| `/admin/orders/[id]` | Order detail with fulfillment controls |
| `/admin/customers` | Customer list and profiles |
| `/admin/promotions` | Discount codes management |
| `/admin/settings` | Store settings |

---

## API Routes

### Products
```
GET    /api/products              List/search products
POST   /api/products              Create product (admin)
GET    /api/products/[id]         Get single product
PATCH  /api/products/[id]         Update product (admin)
DELETE /api/products/[id]         Archive product (admin)
```

### Orders
```
POST   /api/orders                Create order from checkout
GET    /api/orders/[id]           Get order detail
PATCH  /api/orders/[id]/status    Update order status (admin)
```

### Checkout
```
POST   /api/checkout/payment-intent   Create Stripe payment intent
```

### Inventory
```
POST   /api/inventory/adjust      Adjust stock with reason (admin)
```

### Auth
```
GET    /api/auth/[...nextauth]    NextAuth handler (sign in, sign out, etc.)
```

---

## Deployment

### Vercel (frontend + API)

1. Push to GitHub
2. Import project in https://vercel.com/new
3. Add all environment variables in Vercel dashboard
4. Deploy

### Database (Railway, Render, or Supabase)

**Railway:**
```bash
# Install Railway CLI
npm install -g @railway/cli
railway login
railway new
railway add postgresql
railway add redis
# Copy the DATABASE_URL and REDIS_URL from Railway dashboard into Vercel env vars
```

**Supabase** (managed Postgres):
1. Create project at https://supabase.com
2. Copy the connection string (use the "Transaction" pooler for serverless)
3. Set `DATABASE_URL` to the Supabase connection string

### Post-deployment checklist

- [ ] Set `NEXTAUTH_URL` to your production domain
- [ ] Rotate `NEXTAUTH_SECRET` to a new random value
- [ ] Switch Stripe keys from `test` to `live`
- [ ] Set up Stripe webhook for production endpoint
- [ ] Run `prisma migrate deploy` (not `db push`) for production migrations
- [ ] Change default admin password
- [ ] Enable image domains in `next.config.ts`

---

## Development Roadmap

This scaffold implements **Phase 1–3** of the roadmap. Remaining work:

### ✅ Done (Phase 1–3)
- Project setup, TypeScript, Tailwind, Prisma
- Full data model (users, products, orders, inventory, promotions)
- Auth (email/password, role-based)
- Consumer storefront: home, category, product, cart, account
- Admin dashboard: dashboard, products, inventory, orders
- REST API routes for products, orders, inventory
- Stripe payment intent API
- Redis caching helpers
- Cart with Zustand persistence

### 🔜 Phase 4 — Offline Store Integration
- CSV import tool for inventory sync
- POS webhook endpoint (`POST /api/pos/sync`)
- Scheduled sync jobs with BullMQ + Redis
- Conflict resolution rules (oversell handling)

### 🔜 Phase 5 — Polish & Growth
- Advanced search (Meilisearch)
- Wishlists
- Product reviews (create + moderate)
- Order confirmation emails (Resend / SendGrid)
- Full checkout UI with Stripe Elements
- Image upload to S3
- Analytics charts in admin dashboard
- Multi-store support

---

## Common Issues

**"Can't reach database server"**
Make sure Postgres is running: `docker ps` or check your local service.

**"Redis connection refused"**
Make sure Redis is running: `docker ps` or `redis-cli ping`.

**"NEXTAUTH_SECRET is not set"**
Add `NEXTAUTH_SECRET` to your `.env` file. Generate with `openssl rand -base64 32`.

**Prisma "Table does not exist"**
Run `npm run db:push` to sync your schema, then `npm run db:seed`.

**TypeScript errors after schema change**
Run `npm run db:generate` to regenerate the Prisma client.
