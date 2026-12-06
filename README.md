# AWWALSHOP

A product catalogue and lightweight storefront. Customers can browse published
products and collections, view product details, and contact the business to
order through WhatsApp. The protected admin area manages products, categories,
collections, media, and storefront settings.

## Stack

- **Next.js 16.5** (App Router, Server Components, Server Actions, `proxy.ts`)
- **React 19**
- **TypeScript** + **Tailwind CSS v4**
- **PostgreSQL** via **Prisma 6** (local Docker or a hosted PostgreSQL provider)
- **NextAuth v5** (credentials + JWT sessions)
- **Media**: local uploads, optional Vercel Blob uploads, or public external URLs
- **Zod** for validation

## Prerequisites

- Node.js **20.9+** (Node 22/24 recommended)
- Docker Desktop (for the bundled local PostgreSQL) **or** any PostgreSQL database

## Local setup

```bash
# 1. Install dependencies
npm ci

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

Admin sign-in asks for a password only. `ADMIN_EMAIL` selects the account
(default: `admin@awwalshop.com`), and `ADMIN_PASSWORD` sets its password. Use a
strong, unique password before seeding or deploying anywhere public. If you
change `ADMIN_PASSWORD`, sign in with the new value; the stored hash is
refreshed automatically.

A successful sign-in returns you to the admin page you originally requested.
The session stays active for seven days so routine catalogue edits do not ask
for a password each day; signing out ends it immediately.

If you only need to reset the password (without touching catalogue data), run
`npm run admin:password` after setting `ADMIN_PASSWORD`. Both `db:seed` and this
command use Next.js env precedence, so `.env.local` overrides `.env` locally.

### Environment

`.env` is ignored by Git. Start from `.env.example` and keep it in sync when
you add configuration. The app works with PostgreSQL.

**Local (default, no external dependency):** `docker-compose.yml` provides a
local PostgreSQL instance on port `5434`. The default `.env.example` already
points at it:

```env
DATABASE_URL="postgresql://awwalshop:awwalshop_dev_password@localhost:5434/awwalshop?schema=public"
DIRECT_URL="postgresql://awwalshop:awwalshop_dev_password@localhost:5434/awwalshop?schema=public"
```

**Hosted Postgres (for Vercel / production):** use connection strings from any
provider (Vercel Postgres, Neon, Railway, Render, etc.). `DIRECT_URL` should be
a direct (non-pooled) connection when your provider supplies one.

### Product images and uploads

For Google Drive images, set the file's sharing access to **Anyone with the
link** (Viewer), then use its normal Drive share link as the image URL in the
admin catalogue. The app converts supported Drive share links to image-serving
URLs; the image stays on Google Drive and is not copied into Vercel Blob.
For example: `https://drive.google.com/file/d/<FILE_ID>/view?usp=sharing`.
Private Drive files cannot be displayed to catalogue visitors.

Uploads are stored in `public/uploads` during local development and on
self-hosted servers with a persistent, writable filesystem. Vercel has a
read-only filesystem, so set `BLOB_READ_WRITE_TOKEN` to enable uploads to
Vercel Blob. Without it, uploads are disabled on Vercel; public external image
and video URLs can still be used. External media must be accessible to
visitors.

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
| `npm run db:generate` | Generate the Prisma Client |
| `npm run db:push` | Push the Prisma schema to the database |
| `npm run db:seed` | Seed/update the demo catalogue and admin user |
| `npm run admin:password` | Reset the admin password hash from `ADMIN_PASSWORD` |
| `npm run db:reset` | **Destructively** reset and reseed the database |
| `npm run db:studio` | Open Prisma Studio |
| `npm run db:migrate` | Create and apply a Prisma migration (development) |

## Project structure

```text
app/
  (storefront)/       Storefront, shop, product, collection, about and contact pages
  admin/              Protected catalogue dashboard and login
  api/                Auth, media upload and storefront route handlers
components/
  admin/dashboard/    Admin tabs, product/category/collection forms and media UI
  brand/              Logo
  storefront/         Catalogue layout, product cards, gallery and filters
lib/
  actions/            Admin Server Actions
  auth.ts             NextAuth configuration
  db.ts               Prisma singleton
  media-storage.ts    Local and Vercel Blob upload handling
  queries.ts          Admin data queries
  storefront.ts       Public catalogue queries
prisma/
  migrations/         PostgreSQL schema migrations
  schema.prisma       Database models
  seed.ts             Demo catalogue and admin seed
public/uploads/       Local uploaded media
proxy.ts              Admin route protection
```

## Production notes

- Apply the committed migrations to the production database with
  `npx prisma migrate deploy` before the first deployment and when deploying
  schema changes. `npm run db:push` is available for local development.
- Set `DATABASE_URL`, `DIRECT_URL`, `AUTH_SECRET`, `NEXTAUTH_URL`,
  `AUTH_TRUST_HOST`, `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_WHATSAPP_NUMBER`,
  `NEXT_PUBLIC_BUSINESS_NAME`, `NEXT_PUBLIC_BUSINESS_DESCRIPTION`,
  `ADMIN_EMAIL` and `ADMIN_PASSWORD` in the hosting environment. On Vercel,
  also set `BLOB_READ_WRITE_TOKEN` only if you want admin uploads stored in
  Vercel Blob. The value in `.env.example` for `ADMIN_PASSWORD` is a sample;
  replace it with a strong password.
- The build does **not** modify the database; schema changes are explicit via
  the `db:*` scripts.
- `NEXT_PUBLIC_SITE_URL` must be the final public origin so canonical URLs,
  sitemap entries and Open Graph images resolve correctly.

## Troubleshooting

- **`Can't reach database server`** — for local development, make sure Docker
  Desktop is running and `npm run db:up` reports the container as healthy. The
  host port is `5434`. For hosted PostgreSQL, verify the connection strings and
  network access.
- **Google Drive image is missing** — check that sharing is set to **Anyone
  with the link** (Viewer) and that the image URL is a supported Drive share
  link.
- **Media uploads are unavailable on Vercel** — set `BLOB_READ_WRITE_TOKEN` in
  the deployment environment and redeploy. On a self-hosted server, ensure
  `public/uploads` is writable by the app process.
- **`Port 5434 is already allocated`** — another PostgreSQL container is using
  it. Stop it with `docker ps` / `docker stop <name>`, then run `npm run db:up`.
- **`Prisma Client is not generated`** — run `npm run db:generate`. Dependency
  installation also generates it through the `postinstall` script.
