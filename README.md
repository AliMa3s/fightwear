# Fightwear — webshop prototype

A clickable, fully working **front-end prototype** of the webshop for **Fight Academy Deinze** (part of Fast Fitness): gloves,
clothing, protection and accessories for kickboxing, boxing and Muay Thai. It exists to show the club owner what the shop could
look like and how easy it is to manage.

> **Demo only.** There is no backend, no database and no real payment. Everything is stored in the visitor's own browser, so every
> visitor has their own separate demo.

## What it does

**Shop (Dutch, nl-BE, mobile-first)**

- Light mode by default for every visitor; a moon/sun button in the header (shop and admin) and a “Weergave: Licht / Donker”
  choice in the footer and menu switch to dark (remembered per browser, no flash on load).
  Photo sections (hero, category tiles, member block) stay dark in both modes.
- Motion (CSS first; animations live under “MOTION” in `app/globals.css`):
  - The FIGHTWEAR logo drives in on page load; on hover the orange spark zips and the mark leans forward.
  - Hero slider (`components/home/hero-slider.tsx`): three posters that change every 6.5 s. The new photo wipes in from
    the right, the headline rises from a mask and its second line lands with a punch. The progress bars are buttons;
    there is a pause button, swipe works on touch screens, and hovering a button or keyboard focus pauses it.
    Around it: rising embers, a rotating club badge, a light sweep over the main button, slow photo zoom, film grain and,
    on desktop, a small mouse depth effect (`hero-pointer.tsx`).
  - “Nieuw binnen” is an endless row that glides slowly to the left (`lib/hooks/use-auto-rail.ts`); it pauses on hover,
    swipe, keyboard focus and the arrow buttons.
  - Every section has its own entrance while scrolling down: titles rise from a mask with a growing accent line, USP
    icons pop, category tiles wipe up one by one, the member block opens up, popular products tilt in, the club photo
    opens like a curtain. The header turns solid with a thin orange progress line. Uses CSS scroll-driven animations.
  - Visitors whose device asks for less motion (Windows with “Animation effects” off, iOS/Android “Reduce motion”) get a
    calm version: content still fades in, but nothing moves or loops and the posters only change on request.
- Home with hero slider, category tiles, new arrivals row, member-price block, popular products and a link to the club
  website (`FIGHT_ACADEMY_URL`).
- Shop with category & size filters (bottom sheet on mobile), search, sorting (aanbevolen / nieuw / prijs) and empty states.
- Product page: swipeable gallery, size/weight picker, stock indicator (“Nog 3 op voorraad”, “Uitverkocht”), quantity, size guide,
  sticky “In winkelmandje” button on mobile, related products.
- Slide-in cart drawer, cart page with undo, toasts, skeleton loaders.
- Accounts: register / log in / log out (passwords hashed with PBKDF2 via the Web Crypto API), profile with phone and
  “naam van het kind / groep”, order history with status. Google / Microsoft buttons show “Binnenkort beschikbaar”.
- Customer types `klant`, `abonnee`, `personeel` — set only by the admin. Members and staff automatically see their own price
  (normal price struck through + “Ledenprijs” / “Personeelsprijs”). No discount codes.
- Checkout (login required): pickup in the club (free, default) or shipping (€ 6,95), Bancontact or Wero, terms checkbox.
- Fake payment page with **Betaling geslaagd / mislukt / Annuleren**. Success saves the order, lowers the stock and empties the
  cart; failure/cancel keeps the cart.
- Order confirmation, failure page, legal placeholder pages (terms with the 14-day withdrawal right, privacy, contact) marked TODO.

**Admin (`/admin`)** — big buttons, plain Dutch, works on a phone

- Dashboard with new orders, ready-for-pickup, low stock, revenue this month, big tiles and **Demo resetten**.
- Products: list with photo, price, stock and a “zichtbaar in de shop” switch; one simple form with drag & drop / camera photo
  upload (resized and compressed in the browser, reorder, delete), price, optional member/staff discount, sizes with stock per
  size, “Nieuw” / “Sale” label, confirmation before deleting.
- Orders: filter by status, one-click next step (klaar voor afhaling → afgehaald, or verzonden), any status via a dropdown,
  order details with history. Cancelling puts the items back in stock.
- Customers: search and a dropdown to set klant / abonnee / personeel.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # static site in ./out
npm run preview    # serve ./out locally (respects NEXT_PUBLIC_BASE_PATH)
npm run lint
npm run typecheck
```

Node.js 20.9 or newer.

### Logins

| What | Login |
| --- | --- |
| Admin (`/admin`) | username `admin`, password `admin` — **demo only**, hard-coded in `lib/data/admin.ts`. Real authentication comes with the backend. |
| Demo member | `lid@demo.be` / `demo1234` (sees member prices) |
| Demo staff | `personeel@demo.be` / `demo1234` (sees staff prices) |
| Demo customer | `klant@demo.be` / `demo1234` |

You can also just register a new account and make it a member in **Beheer → Klanten**.

## Deploy (GitHub Pages)

Live: **https://alima3s.github.io/fightwear/**

1. `.github/workflows/pages.yml` builds the static export and publishes it on every push to `main`
   (repository **Settings → Pages → Source: GitHub Actions**). It can also be started by hand under **Actions**.
2. GitHub Pages serves the site from a sub-path (`/fightwear/`). The workflow gets it from `actions/configure-pages` and sets
   `NEXT_PUBLIC_BASE_PATH`; `basePath` / `assetPrefix` / all image paths follow it. With a custom domain the sub-path is empty,
   and the next deploy picks that up by itself.
3. `.github/workflows/ci.yml` runs lint, typecheck and build on every push and pull request.

The site is a static export (`output: 'export'`) — no server code. `npm run build` also runs `scripts/postbuild.mjs`, which writes
the route-segment prefetch files under the dotted names the Next.js client requests (Next 16 exports them as nested folders,
which a plain static host can't map).

To test the sub-path locally:

```bash
NEXT_PUBLIC_BASE_PATH=/fightwear npm run build
NEXT_PUBLIC_BASE_PATH=/fightwear npm run preview   # http://localhost:4173/fightwear/
```

(PowerShell: `$env:NEXT_PUBLIC_BASE_PATH="/fightwear"; npm run build`)

**Netlify instead:** `netlify.toml` holds the Netlify settings (build `npm run build`, publish `out`, Node 22, cache and
security headers). Import the repository in Netlify and it deploys at the domain root, without a sub-path.

## Configuration

| File | What |
| --- | --- |
| `app/globals.css` | Color tokens for dark and light mode (`[data-theme]` blocks). The “ink” scale is mirrored in light mode, so components need no theme-specific classes. |
| `config/site.ts` | Shop name, wordmark text, tagline, accent color, page background per theme, club info, pickup address, shipping cost, placeholder company details (KBO …), and `FIGHT_ACADEMY_URL` (default `https://www.fightacademydeinze.be`, override with `NEXT_PUBLIC_FIGHT_ACADEMY_URL`). |
| `lib/i18n/nl.ts` | Every UI text. Add `fr.ts` / `en.ts` with the same shape (`Messages`) for more languages. |
| `data/seed.ts` | The 20 demo products, demo accounts and demo orders loaded on the first visit (`SEED_VERSION`). |

The logo is an original mark (a forward-leaning “F” with an accent speed spark, `components/logo.tsx`, favicon `app/icon.svg`)
next to a text wordmark from `config/site.ts`.

## How it is built

- **Next.js (App Router) + TypeScript + Tailwind CSS v4**, static export, no server code / API routes / server actions.
  Only `next`, `react` and `react-dom` at runtime.
- **Data layer** (`lib/data/`): async repository functions — `products.ts` (`getProducts`, `getProduct`, `saveProduct`,
  `deleteProduct`, `setProductVisibility`, `checkStock`, `adjustStock`), `users.ts` (`registerUser`, `loginUser`, `logoutUser`,
  `getCurrentUser`, `updateProfile`, `getUsers`, `setCustomerType`), `orders.ts` (`createOrder`, `getOrders`, `getOrdersForUser`,
  `getOrder`, `updateOrderStatus`), `cart.ts`, `admin.ts`, `photos.ts`. The UI only talks to these functions (through hooks in
  `lib/hooks/use-data.ts`), so a Supabase implementation can replace them without touching the UI.
- **Storage**: localStorage for products, users, sessions, cart, orders and payments (`fastgear:v1:*` keys, an internal name from the first shop name); IndexedDB for
  uploaded product photos. `lib/data/events.ts` keeps all open tabs in sync.
- **Payments** (`lib/payments/`): `createPayment(order)` and `handlePaymentResult(paymentId, outcome?)` behind a
  `PaymentProvider` interface. The fake provider is used now; a Mollie provider can implement the same interface.
- **Pricing** (`lib/pricing.ts`): one function decides the price from the product and the customer type.
- All money is stored in euro cents incl. 21% VAT and formatted as `€ 24,95`.
- **URLs**: seed products get pre-rendered pages (`/product/pro-sparring-bokshandschoenen/`); products added in the admin use
  `/product/?id=…` (a static host can't create new pages). Home, shop and product pages are pre-rendered with the seed catalog
  so the first paint shows real content; the data stored in the browser takes over right after loading.
- **Seed versioning**: bump `SEED_VERSION` in `data/seed.ts` when the demo data changes — browsers with older demo data then
  start fresh automatically.

### Lighthouse (local production build, gzip, light and dark mode)

| Page | Mobile (simulated) | Desktop |
| --- | --- | --- |
| Home | 81–89 performance · 100 a11y · 100 best practices | 98 · 100 · 100 |
| Shop | 82–86 · 100 · 100 | 97 · 100 · 100 |
| Product | 91–92 · 100 · 100 | 100 · 100 · 100 |
| Login | 91 · 100 · 100 | 98 · 100 · 100 |

Mobile performance varies a few points between runs (Lighthouse simulates a slow phone).

Mobile performance is held back mostly by the React/Next.js runtime that hydrates before the first paint on a throttled CPU;
the real backend version can add server rendering (and smaller client bundles) to push this further.

## Demo limitations

- Data lives only in the current browser (and is lost when site data is cleared). Every visitor has a separate demo;
  “Demo resetten” in the admin restores the seed data.
- Payments are fake. No money moves; you choose the outcome yourself.
- The admin login is a hard-coded demo login (`admin` / `admin`). Anyone who reads this README can log in — fine for a demo.
- Social login, password reset and e-mails are not implemented.
- Registering and logging in need a secure context (https or `localhost`) because of the Web Crypto API.
- Legal texts and company details are placeholders (marked TODO).

## Images

Product, hero and category photos are free-license images from Unsplash (see `public/images/CREDITS.md` for source,
photographer, license and any retouching of each file), converted to WebP, resized (products: 1000 px + 480 px squares, hero
1920×1080 / 900×1200, categories 800×1000) and lazy loaded. A few small brand marks were retouched out — worth a quick look by a
designer before going live.

**Still to replace** (own on-brand placeholders, no suitable free photo found):

- `public/images/products/shin-guards-1(.webp, -sm.webp)` — Scheenbeschermers Pro
- `public/images/products/mouthguard-1(.webp, -sm.webp)` — Gebitsbeschermer

Some photos are stand-ins that don't exactly match the product (e.g. the “Velocity” gloves are light grey, the trainingsshort is
a casual sports short, the two Muay Thai shorts are two crops of one photo). Real product photography of the club collection is
the best next step.

## Next steps

1. **Supabase (EU region)**: tables for products, variants, orders, profiles; Row Level Security; Storage bucket for photos;
   replace the files in `lib/data/` with Supabase calls (same function signatures).
2. **Auth**: Supabase Auth with e-mail + **Google and Microsoft** login; an `admin` role instead of the demo login; customer type
   stored on the profile and only editable by admins.
3. **Mollie** with **Bancontact + Wero**: create the order (status “open”) and the Mollie payment in a serverless function,
   redirect to Mollie’s checkout, and mark the order paid / lower the stock in a **webhook**. This needs a host with server
   functions (e.g. **Netlify** or Vercel) instead of GitHub Pages — implement `PaymentProvider` in `lib/payments/`.
4. **Order e-mails** (confirmation, ready for pickup, shipped) via e.g. Resend or Postmark.
5. **Real legal texts** (terms, privacy, cookie notice) and real company details in `config/site.ts`.
6. **Own domain** (e.g. `fightwear.be`): register it and add it under **Settings → Pages → Custom domain**; analytics without
   cookies if wanted.
7. Replace demo photos with real product photography of the club collection.
