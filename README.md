# TripSync

TripSync is a full-stack travel discovery app built with Next.js App Router. It blends AI itinerary generation, community-submitted places, admin moderation, payments, maps, and shareable trip pages.

Tagline: `Sync Your Journey. Discover the Real City.`

## Stack

- Next.js 14 + React 18 + TypeScript
- Tailwind CSS + local shadcn-style UI primitives
- NextAuth credentials auth
- MongoDB + Mongoose
- Anthropic Claude for itinerary generation with a local fallback
- Leaflet maps, Recharts, DnD Kit, Razorpay, Cloudinary, Nodemailer

## Main Routes

### Public

- `/`
- `/explore`
- `/city/[slug]`
- `/place/[id]`
- `/itinerary/generate`
- `/itinerary/[shareId]`
- `/about`
- `/submit`
- `/backend`
- `/plus`
- `/login`
- `/register`
- `/forgot-password`
- `/reset-password`
- `/payment`

### Authenticated

- `/account`
- `/account/itineraries`
- `/account/saved`
- `/account/submissions`

### Admin

- `/admin`
- `/admin/places`
- `/admin/pipeline`
- `/admin/itineraries`
- `/admin/users`
- `/admin/analytics`
- `/admin/settings`

## Environment Variables

Copy `.env.example` to `.env.local`.

Required for full functionality:

- `MONGODB_URI`
- `NEXTAUTH_URL`
- `NEXTAUTH_SECRET`
- `NEXT_PUBLIC_SITE_URL`

Optional integrations:

- `ANTHROPIC_API_KEY`
- `ANTHROPIC_MODEL`
- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`
- `CLOUDINARY_UPLOAD_FOLDER`
- `SMTP_HOST`
- `SMTP_PORT`
- `SMTP_USER`
- `SMTP_PASSWORD`
- `SMTP_FROM`
- `RAZORPAY_KEY_ID`
- `RAZORPAY_KEY_SECRET`
- `SERPER_API_KEY`
- `MAKCORPS_JWT_TOKEN`

Behavior notes:

- If `ANTHROPIC_API_KEY` is missing, itinerary generation falls back to local demo output.
- If SMTP credentials are missing, email flows fail softly.
- If Cloudinary keys are missing, upload signing returns a helpful error.
- If `MONGODB_URI` is missing, parts of the app use demo-store fallbacks where implemented.

## Local Setup

1. Install dependencies

```bash
npm install
```

2. Create local environment values

```bash
cp .env.example .env.local
```

3. Start the dev server

```bash
npm run dev
```

4. Optional checks

```bash
npm run lint
npm run typecheck
npm run build
```

5. Optional seed script

```bash
npm run db:seed
```

## Demo Accounts

The built-in demo store exposes these default credentials:

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@tripsync.com` | `admin123` |
| Explorer | `user@tripsync.com` | `user123` |

## Notes

- The moderation flow in this repo is currently centered on `PENDING`, `ADMIN_REVIEW`, `LIVE`, and `REJECTED`.
- The project is Vercel-friendly as long as the required environment variables are configured.
- A few integrations include fallback/demo behavior so the UI is still explorable without every external service turned on.
