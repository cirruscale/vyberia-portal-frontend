# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev        # Start Vite dev server (default: http://localhost:5173)
npm run build      # TypeScript check + Vite production build -> dist/
npm run preview    # Preview production build locally
npm run lint       # ESLint (flat config, eslint.config.mjs)
```

Build requires `VITE_API_URL` env var (defaults to `http://localhost:8080`). It is baked into the JS bundle at build time.

## Architecture

**Stack:** React 19 + TypeScript + Vite + Tailwind CSS v4 + React Router v7 (SPA, not Next.js despite the README)

**Two apps in one SPA:**
- **Portal** (customer-facing) -- routes under `/`, layout in `src/layouts/PortalLayout.tsx`
- **CMS** (admin) -- routes under `/cms/*`, layout in `src/layouts/CMSLayout.tsx`

All routes defined in `src/App.tsx` using `<BrowserRouter>`.

**Path alias:** `@/` maps to `src/` (configured in both `vite.config.ts` and `tsconfig.json`).

### Key directories

- `src/lib/api/` -- API client (`client.ts` exports `api` object with typed `get/post/put/patch/delete`) and domain modules (products, orders, cart, auth, categories, cms, upload)
- `src/lib/context/` -- React contexts for auth (`AuthContext`, `CmsAuthContext`) and cart (`CartContext`)
- `src/lib/types.ts` -- Shared TypeScript types
- `src/components/` -- Reusable components (`ui/`, `layout/`, `product/`)
- `src/pages/portal/` -- Customer pages (home, products, cart, checkout, orders, auth, profile)
- `src/pages/cms/` -- Admin pages (dashboard, products, categories, orders, users)

### Auth

Separate token pairs for portal and CMS stored in localStorage (`portal_token`/`cms_token` and refresh variants). Pass `auth: true` and optionally `cms: true` to the `api` client to attach Bearer tokens.

### Deployment

- **Cloudflare Workers (static assets):** build `npm run build`, then `npx wrangler deploy` uploads `dist` per `wrangler.jsonc`; `VITE_API_URL` is a build variable (Settings, Build, Variables and secrets); SPA fallback via `not_found_handling: "single-page-application"`. Do not add `public/_redirects`: Workers rejects `/* /index.html 200` as an infinite loop.
- **Docker:** Multi-stage build (node:20 -> nginx:1.27-alpine), serves from nginx on port 80

### Styling

Tailwind v4. Tokens live in `src/app/globals.css` under `@theme`: `brand` (warm onyx #1C1915, actions, links, dark surfaces; no green backgrounds), `brand-deep`, `brand-soft` (champagne tint), `brass` (brushed brass #C9A35E, price tags and luxe accents), `night` #0B0A08 and `champagne` #EFE3C8 (top strip and footer), `ink`/`ink-2`/`ink-3` (text), `mist` (image wells), `line`, `leaf` (stock/success), `danger`. Two families, loaded from `index.html`: Bodoni Moda (`.type-display`, headlines only, `opsz` pinned at 30 so hairlines survive) and Archivo (UI, body, prices; `.type-wordmark` uses its expanded width for the logo).

Custom component classes (`.btn`, `.field`, `.stepper`, `.price-tag`, `.shell`) must stay inside `@layer components`, and the reset inside `@layer base`. Unlayered CSS beats every Tailwind utility, which previously broke all padding and `lg:hidden` overrides.

Top strip and footer use `.band-luxe` / `.footer-luxe` (onyx gradient, brass hairline); the hero uses `.hero-onyx` and `.text-brass-sheen` for the footer wordmark.

Shared helpers: `lib/format.ts` (`assetUrl`, `taka`, `orderAdvance`: bKash advance = delivery charge + highest per-product `advance_amount`), `lib/delivery.ts` (`deliveryCharge`: zone + total weight -> CMS rate band; mirrors backend `domain.DeliveryCharge`), `lib/hooks/useDeliveryRates.ts` (cached rates), `lib/hooks/useCategoryTree.ts` (cached tree), `components/ui/Icon.tsx`, `components/ui/PriceTag.tsx`.

Checkout: one page (`CheckoutPage`) handles cart checkout, Buy now (`/checkout?buy=<slug>&qty=n`), and guests (`orders.guestCheckout`). Adding to cart opens `CartDrawer` (state in `CartContext`).
