# AWWALSHOP

A simple product catalogue built with Next.js 16. Customers can browse and
filter published products, view full product details and contact the business
to order through WhatsApp. The protected admin area manages products,
categories and the business details used for customer inquiries.

## Stack

- **Next.js 16** (App Router, Server Components, Server Actions, `proxy.ts`)
- **TypeScript** + **Tailwind CSS v4**
- **PostgreSQL** via **Prisma 6** (any provider: local Docker, Neon, Vercel Postgres, Railway, etc.)
- **NextAuth v5** (credentials + JWT sessions)
- **Media uploads**: local filesystem (dev/VPS) or Vercel Blob (Vercel) — external URLs also supported
- **Zod** + **React Hook Form**

## Prerequisites

- Node.js **20.9+** (Node 22/24 recommended)
- Docker Desktop (for the bundled local PostgreSQL) **or** any PostgreSQL database

## Local setup

```bash
# 1. Install dependencies
npm install

# 2. Create your local environment file
copy .env.example .env        # Windows
# cp .env.example .env        # macOS / Linux

# 3. Start the local database (no external services required)
npm run db:up

# 4. Create the schema and load the demo catalogue
npm run db:push
npm run db:seed

# 5. Start the development server
npm run dev
```

Open:

- Storefront — <http://localhost:3000>
- Catalogue admin — <http://localhost:3000/admin/login>

Admin sign-in asks for a password only. The account is selected using
`ADMIN_EMAIL`, and its password is set with `ADMIN_PASSWORD` in your `.env`
(`ADMIN_EMAIL` defaults to `admin@awwalshop.com`). Set a strong, unique
`ADMIN_PASSWORD` before seeding or deploying anywhere public. The value in
`ADMIN_PASSWORD` is authoritative: if it changes, sign in with the new value
and the stored hash is refreshed automatically.

A successful sign-in returns you to the admin page you originally requested.
The session stays active for seven days so routine catalogue edits do not ask
for a password each day; signing out ends it immediately.

If you only need to reset the password (without touching catalogue data), run
`npm run admin:password` after setting `ADMIN_PASSWORD`. Both `db:seed` and this
command use Next.js env precedence, so `.env.local` overrides `.env` locally.

### Environment

`.env` is ignored by Git. Start from `.env.example` and keep it in sync when
you add configuration. The app works with any PostgreSQL database.

**Local (default, no external dependency):** `docker-compose.yml` provides a
local PostgreSQL instance on port `5434`. The default `.env.example` already
points at it:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5434/awwalshop?schema=public"
DIRECT_URL="postgresql://postgres:postgres@localhost:5434/awwalshop?schema=public"
```

**Hosted Postgres (for Vercel / production):** use connection strings from any
provider (Vercel Postgres, Neon, Railway, Render, etc.). `DIRECT_URL` should be
a direct (non-pooled) connection when your provider supplies one.

Media uploads need no external service locally: files are saved to
`public/uploads`. On Vercel (read-only filesystem) set `BLOB_READ_WRITE_TOKEN`
to store uploads in Vercel Blob. You can also skip uploads and use external
image/video URLs.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Generate Prisma Client and build for production |
| `npm start` | Serve the production build |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run TypeScript without emitting |
| `npm run db:up` | Start the PostgreSQL container |
| `npm run db:down` | Stop the PostgreSQL container |
| `npm run db:push` | Push the Prisma schema to the database |
| `npm run db:seed` | Seed/update the demo catalogue and admin user |
| `npm run admin:password` | Reset the admin password hash from `ADMIN_PASSWORD` |
| `npm run db:reset` | Drop, recreate and reseed the database |
| `npm run db:studio` | Open Prisma Studio |
| `npm run db:migrate` | Create a Prisma migration (development) |

## Project structure

```text
app/
  (storefront)/       Catalogue, product details and legacy redirects to the catalogue
  admin/              Protected admin for products, categories, collections, media and settings
  api/                Auth and media upload route handlers
  opengraph-image.tsx Default social share image
components/
  admin/              Admin forms, tables and layout
  brand/              Logo assets
  storefront/         Catalogue header, product cards, gallery and filters
lib/
  actions/            Authenticated Server Actions
  auth.ts             NextAuth configuration
  db.ts               Prisma singleton
  queries.ts          Admin queries
  storefront.ts       Public catalogue queries
prisma/
  schema.prisma       Database models
  seed.ts             Idempotent demo data
supabase/
  migrations/         Supabase Storage bucket setup
proxy.ts              Admin route protection (Next.js 16 proxy convention)
```

## Production notes

- Run `prisma migrate deploy` (after creating migrations) or `npm run db:push`
  against the production database before the first build.
- Set `DATABASE_URL`, `DIRECT_URL`, `AUTH_SECRET`, `NEXTAUTH_URL`,
  `NEXT_PUBLIC_SITE_URL`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` and the Supabase
  Storage credentials (`SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, and
  optionally `SUPABASE_STORAGE_BUCKET` / `SUPABASE_IMAGE_TRANSFORMATIONS`) in
  the hosting environment. Use the
  Supabase pooled URLs shown above and create the public media bucket before
  enabling uploads. `ADMIN_PASSWORD` must be the password you want the admin to use; the
  value in `.env.example` is only a sample. Deployments made before the
  password-only sign-in fix ignore this variable, so redeploy the current code
  and then reset the stored hash with `npm run admin:password` if necessary.
- The build does **not** modify the database; schema changes are explicit via
  the `db:*` scripts.
- `NEXT_PUBLIC_SITE_URL` must be the final public origin so canonical URLs,
  sitemap entries and Open Graph images resolve correctly.

## Troubleshooting

- **`Can't reach database server` (Supabase)** — your network may block outbound
  ports `5432`/`6543`. Try a VPN or mobile hotspot. For offline work, switch to
  the Docker URLs and run `npm run db:up`.
- **`Can't reach database server` (Docker)** — make sure Docker Desktop is
  running and `npm run db:up` reports the container as healthy. The host port
  is `5434`.
- **`Supabase Storage is not configured`** — add `SUPABASE_URL` and
  `SUPABASE_SERVICE_ROLE_KEY` to the environment the server actually loads and
  restart it. If uploads fail with a bucket error, confirm the public
  `product-media` bucket exists and that its MIME/size limits match the app.
- **`Port 5434 is already allocated`** — another PostgreSQL container is using
  it. Stop it with `docker ps` / `docker stop <name>`, then run `npm run db:up`.
- **`Prisma Client is not generated`** — run `npm run db:generate`, or simply
  reinstall dependencies (`npm install` runs it automatically).
