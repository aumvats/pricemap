# Build Constraints — PriceMap

## Stack
- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- Supabase (PostgreSQL for user data, auth)

## Design System

```
Colors:
  primary:       #2563EB
  bg:            #FFFFFF
  surface:       #F8FAFC
  border:        #E2E8F0
  text-primary:  #0F172A
  text-secondary:#64748B
  accent:        #059669
  success:       #10B981
  error:         #EF4444
  warning:       #F59E0B

Typography:
  heading-font:  DM Sans
  body-font:     Inter
  mono-font:     JetBrains Mono
  h1: 32px/2rem, weight 700
  h2: 24px/1.5rem, weight 600
  h3: 18px/1.125rem, weight 600
  body: 15px/0.9375rem, line-height 1.6
  small: 13px/0.8125rem, line-height 1.5
  mono: 14px/0.875rem, line-height 1.5

Spacing:
  base-unit: 4px
  scale: 4px, 8px, 12px, 16px, 24px, 32px, 48px, 64px

Border Radius:
  sm: 4px
  md: 8px
  lg: 12px
  full: 9999px

Animation:
  fast:   120ms ease-out
  normal: 200ms ease-out
  slow:   350ms ease-in-out

Mode: light
```

### Component Specs
- **Buttons:** Primary (#2563EB fill, #FFFFFF text), Secondary (#FFFFFF fill, #E2E8F0 border, #0F172A text), Ghost (transparent, #64748B text). All: 40px height, 8px radius, 500-weight Inter text, 120ms hover transition.
- **Inputs:** #FFFFFF bg, #E2E8F0 border, #0F172A text. 40px height, 8px radius. Focus: #2563EB border + ring `0 0 0 3px rgba(37, 99, 235, 0.12)`.
- **Cards:** #FFFFFF bg, #E2E8F0 border, 12px radius. Hover: shadow `0 1px 3px rgba(0, 0, 0, 0.08)`, 200ms transition.
- **Pricing Table:** Zebra rows (#FFFFFF / #F8FAFC). Fixed header with #F8FAFC bg. Flags 24px. Prices right-aligned in JetBrains Mono.
- **Badges/Pills:** 24px height, 9999px radius. Semantic bg at 10% opacity with matching 600-weight text.
- **Toasts:** Bottom-right stack. #FFFFFF bg, #E2E8F0 border, 8px radius, colored left-border (4px). Auto-dismiss 3s.
- **Code Block:** #0F172A bg, #F8FAFC text, JetBrains Mono 14px, 12px radius, 16px padding. Copy button top-right.

## API Integrations

| API | Base URL | Auth | Purpose |
|-----|---------|------|---------|
| VATComply | `https://api.vatcomply.com` | None | VAT rates (`/rates`) + EU VAT validation (`/vat?vat_number=XX...`) |
| Frankfurter | `https://api.frankfurter.app` | None | Exchange rates (`/latest?from=USD`) |
| REST Countries | `https://restcountries.com/v3.1` | None | Country flags, currency symbols, region grouping |
| ipapi.co | `https://ipapi.co` | None | Fallback country detection from IP (server-side only, 1,000/day) |

### Caching Rules
- Exchange rates: cache 1 hour (hourly refresh)
- VAT rates: cache 24 hours (daily refresh)
- Country metadata: cache 7 days (weekly refresh)
- Widget data: static JSON, regenerated on project save
- ipapi.co: cache per session in localStorage, disable fallback at 900 calls/day

## Build Rules
- `npm run build` MUST pass before you consider any agent done
- No placeholder content (lorem ipsum, "coming soon", fake data)
- No external images unless from a free CDN — use SVG icons and country flag SVGs from REST Countries
- Error states must be visible in the UI, not just console.log
- Mobile-responsive by default
- All API data served from cache — no blocking API calls at page render time
- Widget script must be vanilla JS (<50KB gzipped), no React/framework dependency
- Price calculations use precise arithmetic (avoid floating point display errors — format with `Intl.NumberFormat`)

## v1 Scope Boundary

Build exactly this — nothing more:

- Landing page with live price calculator (type a price → see 40+ countries instantly)
- Google OAuth signup
- Dashboard with project create / edit / delete
- Project supports 1–3 pricing tiers (name + price each)
- Full pricing table with all tiers × all countries, grouped by region
- Export pricing table as JSON and CSV
- Embeddable pricing widget (auto-detect visitor country via timezone, show localized price per tier)
- Widget themes: light and dark
- VAT number validation on public `/validate` page
- Price override (click any cell to set a custom price)
- Rounding rules (nearest .99, .00, .95, or no rounding)
- Free tier (1 project, no widget, no export) + Pro tier ($19/mo)
- Mobile-responsive layout across all pages

Do NOT build: Business tier, historical trends, PPP suggestions, A/B testing, Stripe integration, team features, custom CSS theming, CLI tool, or REST API.
