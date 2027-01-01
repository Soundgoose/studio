<div align="center">

# Soundgoose Studio

**Internal CMS, editorial portal, and Attio CRM viewer for Soundgoose.**

Powered by Payload CMS 3, Next.js 16, PostgreSQL, and Vercel Blob.

![Payload CMS](https://img.shields.io/badge/Payload_CMS-3.97-000000?style=flat-square&logo=payloadcms)
![Next.js](https://img.shields.io/badge/Next.js-16-000000?style=flat-square&logo=next.js)
![React](https://img.shields.io/badge/React-19-149ECA?style=flat-square&logo=react)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Adapter-4169E1?style=flat-square&logo=postgresql&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-7-3178C6?style=flat-square&logo=typescript)

</div>

---

## Overview

**Soundgoose Studio** is the backend content platform and internal portal backing the [Soundgoose](https://github.com/Soundgoose/soundgoose) website. It combines a branded **Payload CMS** admin interface for managing blog posts, newsletters, authors, categories, and media with a lightweight portal for inspecting **Attio CRM** lists and waitlist signups.

## Highlights

- **Payload CMS 3 Admin (`/admin`)** — Branded editorial workspace with custom logo, dashboard banner, quick nav links, and Lexical rich-text editor (`payload/editor.ts`).
- **Content Collections** — Managed schemas for `Posts`, `Newsletters`, `Media`, `Authors`, `Categories`, and `Users` with generated TypeScript types (`payload-types.ts`) and Postgres migrations.
- **REST & GraphQL APIs** — Out-of-the-box Payload endpoints at `/api/[...slug]` and `/api/graphql` (plus `/api/graphql-playground`) consumed by `soundgoose` `apps/web`.
- **PostgreSQL + Migrations** — Uses `@payloadcms/db-postgres` with production migrations bundled in `migrations/`.
- **Vercel Blob Media Storage** — Optional `@payloadcms/storage-vercel-blob` plugin automatically enabled when `BLOB_READ_WRITE_TOKEN` is set.
- **Attio CRM Portal** — Internal views at `/` (overview), `/attio` (workspace lists & entries), and `/waitlist` powered by `app/lib/attio.ts`.
- **Optional Passcode Gate** — Staging/internal access gate at `/access` configured via environment variables (`proxy.ts`).

## Repository Structure

```text
studio/
├── app/
│   ├── (app)/
│   │   ├── access/                 # Optional passcode gateway
│   │   └── (portal)/
│   │       ├── page.tsx            # Studio overview dashboard
│   │       ├── attio/page.tsx      # Attio CRM lists & entries viewer
│   │       └── waitlist/page.tsx   # Waitlist view
│   ├── (payload)/
│   │   ├── admin/[[...segments]]/  # Payload CMS admin UI
│   │   └── api/                    # REST, GraphQL & playground routes
│   ├── components/                 # Shared portal UI components
│   └── lib/attio.ts                # Attio API client helpers
├── payload/
│   ├── collections/                # Authors, Categories, Media, Newsletters, Posts, Users
│   ├── components/                 # Custom Payload admin branding & nav links
│   └── editor.ts                   # Lexical editor configuration
├── migrations/                     # PostgreSQL migrations (Payload)
├── payload.config.ts               # Payload CMS configuration
├── payload-types.ts                # Generated Payload TypeScript types
└── proxy.ts                        # Request proxy / access gate middleware
```

## Collections

| Collection | Purpose |
| :--- | :--- |
| `Posts` | Blog articles consumed by `/blog` on the main site |
| `Newsletters` | Newsletter issues consumed by `/newsletter` on the main site |
| `Media` | Images and assets (stored in Vercel Blob when configured) |
| `Authors` | Content authors linked to posts and newsletters |
| `Categories` | Taxonomy tags for organizing content |
| `Users` | Admin/editor accounts with access to `/admin` |

## Getting Started

### Prerequisites

- **Node.js** `>= 22` (24 recommended to match the main site)
- **pnpm**
- **PostgreSQL** database

### Install & Run

```bash
pnpm install
pnpm payload:migrate
pnpm dev
```

Studio runs at **http://localhost:3001**:

- Portal overview: `http://localhost:3001/`
- Payload Admin: `http://localhost:3001/admin`
- Attio CRM viewer: `http://localhost:3001/attio`
- REST API: `http://localhost:3001/api/posts`, `http://localhost:3001/api/newsletters`
- GraphQL API: `http://localhost:3001/api/graphql`

## Environment Variables

Create `.env.local` for local development:

| Variable | Required | Purpose |
| :--- | :---: | :--- |
| `DATABASE_URI` | Yes* | PostgreSQL connection string (*also accepts `DATABASE_URL` or `POSTGRES_URL`). |
| `PAYLOAD_SECRET` | Yes (prod) | Secret key used by Payload CMS for auth and signing tokens. |
| `NEXT_PUBLIC_SERVER_URL` | No | Public origin URL for Studio (used for links & media URLs). |
| `BLOB_READ_WRITE_TOKEN` | No | Enables Vercel Blob storage for the `media` collection when set. |
| `ATTIO_API_KEY` | No | Enables the `/attio` and `/waitlist` views and CRM stats on `/`. |
| `ATTIO_WAITLIST_LIST_SLUG` | No | Preferred Attio list slug shown by default (e.g. `waitlist`). |
| `GATEWAY_PASSCODE` | No | Enables the `/access` passcode gate when set. |
| `STAGING_PASSCODE` | No | Alternate passcode variable supported by the gateway. |
| `GATEWAY_SESSION_SECRET` | No | Secret used to sign gateway session cookies. |
| `GATEWAY_COOKIE_NAME` | No | Custom cookie name for the gateway session. |
| `GATEWAY_TITLE` | No | Custom heading shown on the `/access` page. |

## Scripts

| Command | Description |
| :--- | :--- |
| `pnpm dev` | Start Next.js dev server on port `3001` |
| `pnpm build` | Build production bundle |
| `pnpm start` | Start production server on port `3001` |
| `pnpm check-types` | Run `next typegen && tsc --noEmit` |
| `pnpm lint` | Run `eslint --max-warnings 0` |
| `pnpm payload:types` | Regenerate `payload-types.ts` after schema changes |
| `pnpm payload:importmap` | Regenerate Payload admin component import map |
| `pnpm payload:migrate` | Run pending PostgreSQL migrations |

### After Changing Payload Collections

Whenever you add or modify collections or custom admin components:

```bash
pnpm payload:types
pnpm payload:importmap
pnpm payload:migrate
```

## Connecting to the Main Website

In the companion **soundgoose** repo (`apps/web/.env.local`), point the frontend to this Studio instance:

```env
STUDIO_API_URL=http://localhost:3001
```

In production, set `STUDIO_API_URL` to your deployed Studio URL.

## License

Private repository — all rights reserved.
