# TrainedByRADHEY — Premium 3D Fitness & Athletic Performance Platform

A complete fitness platform: a cinematic 3D marketing site, 11 program detail pages with their own pricing, booking and youth parent-enquiry flows, WhatsApp integration, Razorpay payments, a member dashboard and an admin dashboard.

**Stack:** Next.js 16 (App Router, TypeScript) · Tailwind CSS 4 · Three.js / React Three Fiber · GSAP + ScrollTrigger · Framer Motion · Lenis · MongoDB · Razorpay · Cloudinary (optional)

---

## Quick start

```bash
npm install
cp .env.example .env.local     # then fill in the values (see below)
npm run dev                     # http://localhost:3000  (or: npm run dev -- -p 3100)
```

Requirements: Node 20+ and a MongoDB server (local `mongod` or MongoDB Atlas).

On first request the app **seeds the database** with all programs, plans, site settings and the trainer profile, and creates the first **admin account** from `ADMIN_EMAIL` / `ADMIN_PASSWORD`.

- Website: `/`
- Admin dashboard: `/admin` (log in at `/login` with the admin credentials from `.env.local`)
- Member dashboard: `/dashboard`

Create or reset an admin later:

```bash
npm run create-admin -- owner@yourdomain.com "A-Strong-Password" "Owner Name"
```

---

## Things the owner must set before launch

The admin **Overview → Launch checklist** tracks these.

| What | Where |
|---|---|
| **WhatsApp number** | `NEXT_PUBLIC_WHATSAPP_NUMBER` in `.env.local` (or `WHATSAPP_NUMBER` in `src/config/site.ts`), or **Admin › Site settings** (admin value wins). Digits only incl. country code, e.g. `919876543210`. |
| **Prices** | **Admin › Pricing plans**. Every program has 3 tiers × 1/3/6/12-month prices. Empty = shows `₹XXXX` and routes to WhatsApp. The database currently holds **demo prices** (`npm run demo-prices`; undo with `npm run demo-prices -- --clear`) — replace them with real prices before launch. |
| **Trainer profile** | **Admin › Trainer** — name, photo, bio, real qualifications/certifications/achievements only. |
| **Contact & socials** | **Admin › Site settings**. |
| **Brand name** | Admin › Site settings (and `BRAND` in `src/config/site.ts` for metadata defaults). |
| **Testimonials / transformations** | Admin — only real members with written consent (publishing without the consent box is blocked). |
| **Verified statistics** | Admin › Site settings › Statistics. Until set, the site shows factual numbers about the programs instead. |
| **Privacy & Terms** | `/privacy` and `/terms` are templates — have them reviewed and add refund/cancellation policy. |
| **Program copy** | Admin › Programs — every section of every detail page is editable. Review it against your actual services. |

---

## WhatsApp integration

- One configurable number (env → config → admin override). All buttons use `https://wa.me/<number>?text=<encoded message>`, which opens the WhatsApp app when installed and WhatsApp Web otherwise.
- Every program has its own prefilled message (editable in Admin › Programs). Plan cards send plan + duration, e.g. *"…the HYROX Performance (3 months) of your HYROX Training Program…"*.
- A floating WhatsApp button appears on every public page and adapts its message to the program being viewed.

## Bookings & enquiries

- `/book` — consultation request with validation (client + server, shared Zod schema). Under-18s must provide parent/guardian details and consent and are routed to the Youth program. Saved to MongoDB → **Admin › Bookings** (status + notes). The success screen says it is a *request*, not a confirmed booking.
- `/youth/enquiry` — separate parent/guardian flow with consent checkboxes → **Admin › Youth enquiries**.
- Spam protection: honeypot + per-IP rate limits. CSRF: same-origin check on all mutations.

## Payments (Razorpay)

1. Add `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` (use test keys first) and restart.
2. In the Razorpay dashboard add a webhook to `https://YOUR_DOMAIN/api/payments/webhook` with events `payment.captured`, `order.paid`, `payment.failed`, and put its secret in `RAZORPAY_WEBHOOK_SECRET`.

Flow: the server computes the amount from the plan → creates a Razorpay order → Checkout → the server verifies the HMAC signature → payment marked paid and membership created (idempotent; the webhook is a backup). Plans without a price, or with Razorpay disabled, show "Enquire on WhatsApp" instead — no fake checkout.

Admins can also record offline payments (cash/UPI/bank) when adding a membership to a customer.

## Images (Cloudinary)

Set `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` to store uploads on Cloudinary (served as WebP/AVIF via `f_auto,q_auto`). Without them, uploads go to `./storage/uploads` and are served from `/api/media/…` — fine on a VPS, **not** on serverless hosts (use Cloudinary there). Uploads are verified by magic bytes (JPG/PNG/WebP/AVIF only, 8 MB max).

---

## The 3D animal system

`src/components/beast/` — one fixed WebGL layer behind the page (loaded after first paint, so it never blocks LCP).

- **Six animals** — Gorilla, Lion, Tiger, Wolf, Eagle, Bull (`src/config/beasts.ts`), each mapped to programs.
- **Cinematic particle sculptures** (15k particles desktop / 11k mobile) with rim lighting, depth shading, feature lines, an orange volumetric glow, floating dust, mouse parallax and cursor repulsion.
- **Scroll direction**: any element with `data-beast="lion" data-beast-pos="left|right|center|hero" data-beast-intensity="0.5"` cues the scene. Changing animal triggers an explode-and-reform morph with a 360° turn.
- Respects `prefers-reduced-motion`, falls back gracefully without WebGL.

### Adding realistic 3D models (recommended for launch)

By default each sculpture is generated procedurally from the animal's silhouette. To use **realistic** models:

1. Obtain licensed GLB models (e.g. purchased from a 3D marketplace — check the licence allows commercial web use).
2. Optimise them: `npx @gltf-transform/cli optimize gorilla.glb public/models/gorilla.glb --compress meshopt --texture-compress webp`
3. Map them in `src/config/beasts.ts`: `export const BEAST_MODELS = { gorilla: "/models/gorilla.glb", … }`

The engine samples the model's surface into the same particle system, so morphs, lighting and interactions keep working.

---

## SEO & performance

Per-page titles/descriptions/canonicals, Open Graph image, JSON-LD (HealthClub, WebSite, Service + Offers, BreadcrumbList, FAQPage), `sitemap.xml`, `robots.txt`, semantic headings, skip link, focus styles, `next/font`, AVIF/WebP images, lazy 3D. Admin, dashboard and API routes are excluded from indexing.

## Deployment

Any Node host (Vercel, Render, Railway, a VPS):

1. MongoDB Atlas (or other) → `MONGODB_URI`, `MONGODB_DB`.
2. Set every variable from `.env.example` (generate `AUTH_SECRET` with `openssl rand -base64 48`, set `NEXT_PUBLIC_SITE_URL` to your domain).
3. `npm run build && npm start`.
4. Change the admin password after first login (Member profile › Password).

If the database is unreachable, public pages still render from the bundled seed content; forms show a friendly error that points to WhatsApp.

### Vercel

1. Push the project to a GitHub repository and import it in Vercel (framework preset: Next.js — no extra config needed).
2. **MongoDB Atlas** is required (a local `mongod` is not reachable from Vercel). In Atlas › Network Access allow `0.0.0.0/0`, because Vercel has no fixed IPs.
3. **Cloudinary is required for image uploads** — Vercel's filesystem is read-only, so local upload storage is disabled there.
4. In Vercel › Settings › Environment Variables add everything from `.env.example`: `MONGODB_URI`, `MONGODB_DB`, `AUTH_SECRET`, `NEXT_PUBLIC_SITE_URL` (your Vercel/custom domain), `NEXT_PUBLIC_WHATSAPP_NUMBER`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, the `CLOUDINARY_*` keys and, when ready, the `RAZORPAY_*` keys. Redeploy after changing a `NEXT_PUBLIC_*` value (they are baked in at build time).
5. Point the Razorpay webhook to `https://YOUR_DOMAIN/api/payments/webhook`.
6. Note: the spam rate limiter is in-memory, so on Vercel it applies per server instance (the honeypot still applies everywhere).

## Project structure

```
src/
  app/(site)/        public website (home, programs/[slug], pricing, about, book, youth/enquiry, login…)
  app/dashboard/     member dashboard (plans, schedule, history, progress, bookings, payments, profile)
  app/admin/         admin dashboard
  app/api/           route handlers (bookings, enquiries, auth, payments, me/*, admin/*)
  components/beast/  3D engine (scene, shapes, scroll director)
  components/        home sections, pricing, forms, dashboard/admin UI
  content/           seed content: programs, plans, site defaults
  config/            site + WhatsApp config, animal config
  lib/               db, auth (JWT cookies + bcrypt), validators (Zod), razorpay, uploads
```
