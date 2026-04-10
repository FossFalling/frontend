# Frontend - OrderMatrix

Next.js + TypeScript + Tailwind frontend for the order management and online ordering backend.

## Stack

- Next.js (App Router)
- TypeScript (strict mode)
- Tailwind CSS
- Native `fetch` API with typed service layer

## Quick Start

```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

Default frontend URL: `http://localhost:3000`  
Expected backend URL: `http://localhost:3001/api`

## Environment

Set API URL in `.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:3001/api
```

## Implemented Screens

### Customer

- `GET /products`, `GET /products/:id` via:
  - `/`
  - `/products/[id]`
- Auth:
  - `/login`
  - `/register`
- Cart:
  - `/cart`
- Checkout + create order:
  - `/checkout`
- Order tracking:
  - `/orders`
  - `/orders/[id]`
- Profile:
  - `/profile`

### Admin

- Dashboard stats:
  - `/admin` (`GET /admin/orders/stats`)
- Product management:
  - `/admin/products`
- Category management:
  - `/admin/categories`
- Order management:
  - `/admin/orders`
  - `/admin/orders/[id]`
- User management:
  - `/admin/users`

## Structure

```txt
app/                  # Routes and pages
components/           # UI and page components
lib/api/              # API client, service methods, types
providers/            # Auth/session provider
hooks/                # Route guard hooks
```

## Notes from Backend Mapping

- Product list query uses `categoryId` and `sortBy`.
- Order list filter uses `orderStatus`.
- Product list response returns `primaryImage` for grid cards.
- Admin product listing currently reuses public `GET /products` endpoint (active products only).
