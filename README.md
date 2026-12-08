# E-Commerce

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Server state

TanStack Query manages product and signed-in cart data. Product query keys and
API functions live in `src/lib/queries/products.ts`; cart queries and
optimistic add, update, and remove mutations live in `src/lib/queries/cart.ts`.
The shared query client is configured in `src/components/providers/QueryProvider.tsx`.
Product API routes read from MongoDB through Mongoose, and cart API routes
persist each signed-in user's cart there. Cart access requires signing in;
guest cart data is not stored locally.

Set `MONGODB_URI` in the root `.env.local` file. For the included local MongoDB
container, run `docker compose up -d` and use:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/atelier
```

For Atlas or another hosted MongoDB instance, set `MONGODB_URI` to its full
connection string, including the database name.
