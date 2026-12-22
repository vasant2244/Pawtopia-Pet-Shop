# PAWTOPIA

Responsive pet-shop storefront built with React, TypeScript, Vite, and Supabase.

## Run locally

```sh
npm install
npm run dev
```

Without Supabase settings, the shop uses its sample catalog and keeps order placement disabled rather than pretending to save an order.

## Connect Supabase

1. Create a Supabase project.
2. Run [`supabase/schema.sql`](./supabase/schema.sql) in the Supabase SQL Editor. It creates the product catalog, customer orders, row-level security policies, and a server-side order function that recalculates prices from the catalog.
3. Copy `.env.example` to `.env.local` and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` using your project URL and publishable/anon key.
4. Restart Vite. The page will display the live catalog and enable guest order creation.

Guest orders are inserted through a server-side database function that recalculates prices from the catalog. Row-level security prevents guests from reading order records. Never put a Supabase service-role key in the browser app. Payment processing and a protected admin dashboard are not configured.
