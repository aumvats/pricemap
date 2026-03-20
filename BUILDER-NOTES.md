# Builder Agent Notes

## Build Status
- npm run build: ✅ PASS (Next.js 16.2.0 Turbopack, 0 TypeScript errors)
- Pages built: `/`, `/validate`, `/pricing`, `/dashboard`, `/project/new`, `/project/[id]`, `/settings`
- API routes built: `/api/prices`, `/api/validate`, `/api/projects`, `/api/projects/[id]`, `/api/export/[id]`, `/api/widget/[id]`, `/api/cron/rates`, `/api/cron/vat`, `/api/cron/countries`
- Auth callback: `/auth/callback`
- Core feature working: ✅ (price calculation, pricing table, VAT validation, project CRUD, widget generation, export)

## Architecture
- **Framework:** Next.js 16 (App Router) with TypeScript + Tailwind CSS v4
- **Styling:** Tailwind v4 CSS-based config (design tokens in `@theme` block in `globals.css`)
- **Auth:** Supabase Auth with middleware protecting `/dashboard`, `/project/*`, `/settings`
- **API caching:** Next.js fetch cache with `revalidate` (hourly for exchange rates, daily for VAT, weekly for countries)
- **Widget:** Vanilla JS generated server-side, uses safe DOM methods (createElement/textContent, no innerHTML)

## Deferred / Skipped
- Business tier ($39/mo) — deferred to v2 per spec
- Historical exchange rate trends — v2
- Rate change email notifications — v2
- PPP suggestions — v2
- A/B testing, Stripe integration, team features, custom CSS theming, CLI tool — v2
- ipapi.co daily usage tracking table exists in migration but rate-limit enforcement not implemented (needs Supabase connection)

## Known Issues
- Next.js 16 deprecates `middleware.ts` in favor of `proxy` — middleware works but shows a console warning. Migration to proxy convention can be done later.
- Widget preview on `/project/[id]` Widget tab shows a placeholder with the script URL rather than a live iframe render (would need a separate preview route)
- Supabase connection required for auth/projects features — without `.env.local` configured, protected routes redirect to `/` but public pages (landing, validate, pricing) work fully

## API Status
- Frankfurter (exchange rates): ✅ integrated, hourly cache
- VATComply (VAT rates + validation): ✅ integrated, daily cache + on-demand validation
- REST Countries (country metadata): ✅ integrated, weekly cache with fallback to hardcoded 47 countries
- ipapi.co (IP geolocation): ✅ integrated as server-side fallback

## File Count
- 7 pages, 9 API routes, 6 UI components, 9 feature components
- 6 lib modules (supabase, pricing, widget-gen, timezone-country, countries-data + 4 API clients)
- 1 middleware, 1 types file, 1 SQL migration
