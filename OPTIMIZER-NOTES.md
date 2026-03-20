# Optimizer Notes — PriceMap

## Performance
- Images optimized: 0 (only external SVG flags — raw `<img>` appropriate, `next/image` not beneficial for small external SVGs)
- Dynamic imports added: 0 (no heavy components identified)
- Server Components converted: 0 (pages that could be server components already are: `/validate`, `/pricing`; others require interactivity)
- Font optimization: ✅ (DM Sans, Inter, JetBrains Mono all via `next/font/google`)

## SEO
- Root metadata: ✅ (title, description, keywords, OpenGraph, Twitter card)
- Per-page titles: ✅ (added layout.tsx with metadata for `/dashboard`, `/project/*`, `/settings`; `/validate` and `/pricing` already had metadata)
- OG tags: ✅
- Sitemap: ✅ (`src/app/sitemap.ts` — `/`, `/validate`, `/pricing`)
- Robots: ✅ (`src/app/robots.ts` — allows public pages, disallows `/api/`, `/auth/`, `/dashboard`, `/project/`, `/settings`)

## Accessibility
- Semantic HTML: ✅ (all pages use `<header>`, `<main>`, `<footer>`, `<nav>` appropriately)
- ARIA labels: ✅ (added `aria-label` to currency select, country prefix select, editable pricing cells, override reset dots)
- Keyboard nav: ✅ (added `role="button"`, `tabIndex`, and `onKeyDown` handlers to editable pricing cells and override dots)
- Color contrast: ✅ (primary blue #2563EB on white, text-primary #0F172A on white — both exceed 4.5:1 ratio)
- Alt text: ✅ (flag images now use `"<country name> flag"` instead of bare ISO codes)

## Error Handling
- Global error boundary: ✅ (created `src/app/error.tsx` with "Try again" button)
- 404 page: ✅ (created `src/app/not-found.tsx` with branded design and back link)
- Loading UI: ✅ (created `src/app/loading.tsx` for route transitions)
- API fallbacks: ✅ (already existed — exchange rates, VAT rates, and country data all have cache fallbacks)

## Deployment Ready
- .env.example complete: ✅ (added descriptions for all variables, removed unused `SUPABASE_SERVICE_ROLE_KEY`)
- README exists: ✅ (rewritten with project name, description, setup instructions, env vars, and spec link)
- Build passes: ✅

## Security Hardening
- Removed `details: String(error)` from all 12 API error responses (prevented leaking internal error messages, stack traces, and DB schema info to clients)
- Widget error response no longer exposes internal error details to third-party sites
- Cron auth upgraded to timing-safe comparison (`crypto.timingSafeEqual`) in all 3 cron routes
- Cron auth now rejects requests when `CRON_SECRET` env var is unset (previously accepted `Bearer undefined`)

### Known Issues (Not Fixed — Outside Optimizer Scope)
- PATCH `/api/projects/[id]` spreads raw request body into Supabase update (needs field allowlist — feature addition)
- Widget endpoint auth model conflicts with third-party script loading (needs architectural redesign)
- Dashboard/Settings pages never fetch profile data (feature gap, not optimization)
- VAT validation has no rate limiting (feature gap)
- CSV export has no formula injection sanitization (security feature addition)
- POST `/api/projects` has no input validation (needs zod or similar — feature addition)

## Code Cleanup
- Consolidated duplicate Supabase imports (`supabase.ts`)
- Removed unused `language` prop from `CodeBlock` interface
- Removed unused `Tier` import and redundant type assertion from `ProjectCard`
- Merged duplicate switch cases in `restcountries.ts` `mapRegion()`
- Removed no-op `useEffect` in settings page (replaced with `const loading = false`)
- Removed stale QA fix comments from `VATValidatorForm`, `PricingTable`, `types/index.ts`, and `auth/callback`
- Fixed misleading comment in `timezone-country.ts` (claimed to be used by widget; actually unused)
- Fixed inaccurate comment in `countries-data.ts` (claimed "with VAT rates"; array has no VAT rates)
- Fixed "fallback only" comment in `countries-data.ts` (also used as primary source in RoundingSettings)
- Added rationale to eslint-disable comment in `PricingTable.tsx`
- Removed self-evident "JSON format" comment from export route

## Build Output
- Total pages: 18 (+ robots.txt + sitemap.xml)
- Build time: ~3.4s (compile 1.9s + TypeScript 1.4s + static gen 0.1s)
- Any warnings: middleware deprecation warning (pre-existing, documented in BUILDER-NOTES.md)
