# PriceMap — Implementation Plan

## Tech Stack
- **Framework:** Next.js 15, App Router, TypeScript
- **Styling:** Tailwind CSS v3 (custom design tokens)
- **Database:** Supabase PostgreSQL + Supabase Auth (Google OAuth + magic link)
- **Caching:** Next.js fetch cache (`next: { revalidate: N }`) — no Edge KV needed
- **APIs:** VATComply, Frankfurter, REST Countries, ipapi.co (all free, no auth)
- **Deployment:** Vercel (cron jobs via vercel.json)

## Project Setup
- **Package manager:** npm
- **Key dependencies:** `@supabase/supabase-js @supabase/ssr clsx tailwind-merge date-fns`
- **Dev dependencies:** `@types/node @types/react typescript`

**`.env.local` / `.env.example`:**
```
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...
NEXT_PUBLIC_APP_URL=http://localhost:3000
CRON_SECRET=random-secret-for-cron-auth
```
No API keys needed for VATComply, Frankfurter, REST Countries, or ipapi.co.

## File Structure
```
src/
├── app/
│   ├── layout.tsx                     # Root layout, Toaster
│   ├── page.tsx                       # Landing + Calculator
│   ├── dashboard/page.tsx             # Project list
│   ├── project/
│   │   ├── new/page.tsx               # Create project form
│   │   └── [id]/page.tsx              # Tabs: Pricing | Widget | Settings
│   ├── validate/page.tsx              # VAT Validator (public)
│   ├── pricing/page.tsx               # Plan comparison
│   ├── settings/page.tsx              # Account settings
│   ├── auth/callback/route.ts         # Supabase OAuth callback
│   └── api/
│       ├── prices/route.ts            # GET cached exchange+VAT data
│       ├── validate/route.ts          # GET ?vat_number=DE123
│       ├── export/[id]/route.ts       # GET ?format=json|csv
│       ├── widget/[id]/route.ts       # GET widget .js file
│       ├── projects/route.ts          # GET list, POST create
│       ├── projects/[id]/route.ts     # GET, PATCH, DELETE
│       └── cron/
│           ├── rates/route.ts         # Hourly (Frankfurter)
│           ├── vat/route.ts           # Daily (VATComply)
│           └── countries/route.ts     # Weekly (REST Countries)
├── components/
│   ├── ui/
│   │   ├── Button.tsx                 # Primary/Secondary/Ghost variants
│   │   ├── Input.tsx                  # Text input with focus ring
│   │   ├── Card.tsx                   # White bg, border, 12px radius
│   │   ├── Badge.tsx                  # Semantic pill (success/warning/error/info)
│   │   ├── Toast.tsx                  # Bottom-right stack, auto-dismiss 3s
│   │   └── CodeBlock.tsx              # Dark bg, JetBrains Mono, copy button
│   └── features/
│       ├── PriceCalculatorInput.tsx   # Hero input + currency dropdown + Calculate
│       ├── PricingTable.tsx           # Full table with region groups + stagger anim
│       ├── PricingTableCell.tsx       # Editable cell with override indicator
│       ├── ProjectCard.tsx            # Dashboard card grid item
│       ├── TierEditor.tsx             # Add/edit up to 3 tiers
│       ├── WidgetPreview.tsx          # Device-frame mock + live preview
│       ├── EmbedCode.tsx              # Copy-ready script + div snippet
│       ├── VATValidatorForm.tsx       # Prefix dropdown + number input + result card
│       └── RoundingSettings.tsx       # Radio: .99/.00/.95/none + country exclusions
├── lib/
│   ├── api/
│   │   ├── frankfurter.ts             # fetchRates(): Record<string, number>
│   │   ├── vatcomply.ts               # fetchVATRates(), validateVATNumber()
│   │   ├── restcountries.ts           # fetchCountries(): CountryData[]
│   │   └── ipapi.ts                   # detectCountryFromIP(): string|null
│   ├── pricing.ts                     # computePricingTable(), applyRounding()
│   ├── timezone-country.ts            # TIMEZONE_TO_COUNTRY: Record<string,string>
│   ├── widget-gen.ts                  # generateWidgetJS(project, pricingData): string
│   ├── countries-data.ts              # Static list of 40+ target countries
│   └── supabase.ts                    # createClient (server), createBrowserClient
├── middleware.ts                      # Protect /dashboard, /project/*, /settings
└── types/index.ts                     # Project, Tier, PricingRow, CountryData, etc.
```

## Pages & Routes (Build Priority Order)

1. **`/`** — Hero + price input (48px, 480px wide) + PricingTable on submit. CTA card below. No auth.
2. **`/validate`** — VAT prefix dropdown + number input + result card. Public SEO page.
3. **`/pricing`** — Static plan comparison table (Free/Pro). No auth.
4. **`/dashboard`** — 2-col project card grid + sidebar usage widget. Auth required.
5. **`/project/new`** — Name field + currency dropdown + tier editor. Auth required.
6. **`/project/[id]`** — Three tabs: Pricing Table (editable cells), Widget (preview + embed), Settings (rounding, exclusions). Auth required.
7. **`/settings`** — Profile display, plan badge, future billing placeholder. Auth required.

## Components Inventory

**`PriceCalculatorInput`** — Props: `onCalculate(price, currency)`. State: input value, currency. Renders oversized input (h-12, max-w-[480px]) + currency select (USD/EUR/GBP/JPY/CHF/CAD/AUD + others) + "Calculate" button (primary).

**`PricingTable`** — Props: `rows: PricingRow[], tiers: Tier[], isLoading`. Renders region group headers (sticky, surface bg), zebra rows (white/#F8FAFC), stagger animation (30ms × index via CSS `animation-delay`). Columns: Flag (24px img), Country, Currency Code (mono), Local Price (mono, right-align), VAT % (body), Total w/ Tax (mono, 600w). If `isLoading`, show 12 skeleton rows.

**`PricingTableCell`** — Props: `value, isOverride, onSave(v), autoCalc`. Click → enters edit mode (blue border + 5% blue bg). Blue dot indicator on override. Hover dot → tooltip "Manual override. Auto: {autoCalc}". Click dot → reset.

**`ProjectCard`** — Props: `project: Project`. Shows name (h3), base price (mono), country count badge (info), last updated (small/text-secondary), status pill (Active=success, Draft=warning). Hover: shadow transition 200ms. Links to `/project/{id}`.

**`TierEditor`** — Props: `tiers, onChange`. Up to 3 tiers. Each row: name input + price input + remove button. "Add Tier" button (secondary, disabled at 3). Renders inline in project form.

**`WidgetPreview`** — Props: `projectId, theme`. Renders device-frame div containing an `<iframe>` that loads the widget script. Theme toggle (light/dark) triggers re-render.

**`EmbedCode`** — Props: `projectId`. Renders two CodeBlock snippets: script tag + div tag. Copy button with checkmark animation on copy.

**`VATValidatorForm`** — State: prefix, number, result. Prefix dropdown auto-fills from first 2 chars typed. On submit: POST to `/api/validate`. Result card animates in (200ms slide-down): green/red/yellow left border based on status.

**`RoundingSettings`** — Props: `settings, onChange`. Radio group (Round .99/.00/.95/No rounding) + multi-select for excluded countries.

## API Integration Plan

### Frankfurter — Exchange Rates
- **Endpoint:** `GET https://api.frankfurter.app/latest?from=USD`
- **Response:** `{ base: "USD", rates: { EUR: 0.92, GBP: 0.79, ... } }`
- **Cache:** `fetch(url, { next: { revalidate: 3600 } })` — auto-refreshes hourly
- **Usage in code:** `lib/api/frankfurter.ts` → `fetchRates(base)` returns `Record<string, number>`
- **Failure:** Returns stale cached data; show "Rates as of {date}" badge in table header

### VATComply — VAT Rates
- **Endpoint:** `GET https://api.vatcomply.com/rates`
- **Response:** `{ rates: { DE: 0.19, FR: 0.20, GB: 0.20, ... } }` (EU + selected countries)
- **Cache:** `fetch(url, { next: { revalidate: 86400 } })` — daily
- **Validation:** `GET https://api.vatcomply.com/vat?vat_number={number}` — proxied via `/api/validate`
- **Throttle:** Server-side queue limits validation to 1 req/sec
- **Failure:** Stale rates fine (change once/year); validation shows yellow "unavailable" card

### REST Countries — Country Metadata
- **Endpoint:** `GET https://restcountries.com/v3.1/all?fields=name,cca2,flags,currencies,region`
- **Cache:** `fetch(url, { next: { revalidate: 604800 } })` — weekly
- **Used for:** Flag SVG URLs, currency symbols (€/£/¥), region grouping, ISO code mapping
- **Failure:** Fall back to static list in `lib/countries-data.ts` (hardcoded 40+ entries)

### ipapi.co — IP Geolocation (Fallback Only)
- **Endpoint:** `GET https://ipapi.co/json/` — server-side only
- **Usage:** Only when browser `Intl` timezone is ambiguous (multi-country timezones)
- **Rate limit enforcement:** Track daily count in Supabase `ipapi_usage` table; disable at 900/day
- **Client cache:** Store result in `localStorage` for 7 days — at most 1 call per unique visitor
- **Failure:** Fall back to timezone-only detection (90%+ accurate)

## Data Flow

**Price Calculation (Landing + Project):**
1. User enters price + currency → client calls `/api/prices?base=USD`
2. API route calls `fetchRates(base)` + `fetchVATRates()` + `fetchCountries()` (all cached)
3. `pricing.ts::computePricingTable(price, currency, rates, vatRates, countries, overrides, settings)` runs client-side math
4. Returns `PricingRow[]` sorted by region: Europe → Asia-Pacific → Americas → Other

**Projects:**
- Stored in Supabase `projects` table (user_id FK, tiers JSONB, overrides JSONB, settings JSONB)
- API routes: `GET /api/projects` (list), `POST /api/projects` (create), `PATCH /api/projects/[id]`, `DELETE /api/projects/[id]`
- Client fetches via SWR or `useEffect` + state

**Widget:**
- On project save → `POST /api/projects/[id]` (PATCH) triggers `generateWidgetJS()`
- Widget JS written to `/public/w/[id].js` OR returned dynamically from `/api/widget/[id]`
- Widget inlines pricing JSON; zero runtime API calls from visitor browser
- Timezone → country via `lib/timezone-country.ts` (static map of ~400 IANA timezones)

**Export:**
- `GET /api/export/[id]?format=json` → returns JSON pricing array (Pro only check)
- `GET /api/export/[id]?format=csv` → returns CSV string with Content-Disposition header

## Database Schema (Supabase Migration)

```sql
-- File: supabase/migrations/001_initial.sql

create table profiles (
  id uuid references auth.users primary key,
  email text,
  plan text default 'free',        -- 'free' | 'pro'
  vat_count_today int default 0,
  vat_count_reset timestamptz default now(),
  created_at timestamptz default now()
);

create table projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null,
  name text not null,
  base_currency text default 'USD',
  tiers jsonb default '[]',         -- [{name, price}]
  overrides jsonb default '{}',     -- {countryCode: {tierIdx: price}}
  settings jsonb default '{}',      -- {roundingRule, excludedCountries[]}
  widget_theme text default 'light',
  status text default 'draft',      -- 'draft' | 'active'
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table ipapi_usage (
  date date primary key default current_date,
  count int default 0
);

alter table profiles enable row level security;
alter table projects enable row level security;

create policy "own profile" on profiles for all using (auth.uid() = id);
create policy "own projects" on projects for all using (auth.uid() = user_id);
```

## Tailwind Config (extend section)

```js
// tailwind.config.ts — extend block
extend: {
  colors: {
    primary: '#2563EB',
    surface: '#F8FAFC',
    border: '#E2E8F0',
    'text-primary': '#0F172A',
    'text-secondary': '#64748B',
    accent: '#059669',
    success: '#10B981',
    error: '#EF4444',
    warning: '#F59E0B',
  },
  fontFamily: {
    heading: ['DM Sans', 'sans-serif'],
    body: ['Inter', 'sans-serif'],
    mono: ['JetBrains Mono', 'monospace'],
  },
  borderRadius: { sm: '4px', md: '8px', lg: '12px', full: '9999px' },
  transitionDuration: { fast: '120ms', normal: '200ms', slow: '350ms' },
  transitionTimingFunction: { 'ease-out': 'ease-out', 'ease-in-out': 'ease-in-out' },
}
```
Google Fonts import in `app/layout.tsx`: DM Sans (400,600,700), Inter (400,500), JetBrains Mono (400).

## Build Order (Step-by-Step)

1. `npx create-next-app@latest pricemap --typescript --tailwind --app --eslint --src-dir`
2. `npm install @supabase/supabase-js @supabase/ssr clsx tailwind-merge date-fns`
3. Update `tailwind.config.ts` with full design tokens above
4. Add Google Fonts to `app/layout.tsx` + set default `font-body` on `<body>`
5. Create `src/types/index.ts` — `Project, Tier, PricingRow, CountryData, VATValidationResult`
6. Create `src/lib/supabase.ts` — `createServerClient()` and `createBrowserClient()`
7. Create `src/middleware.ts` — protect `/dashboard`, `/project/*`, `/settings` routes
8. Create `src/lib/api/frankfurter.ts` — `fetchRates(base: string)`
9. Create `src/lib/api/vatcomply.ts` — `fetchVATRates()`, `validateVATNumber(vat: string)`
10. Create `src/lib/api/restcountries.ts` — `fetchCountries()` with 7-day revalidate
11. Create `src/lib/api/ipapi.ts` — `detectCountry(ip: string)` server-side only
12. Create `src/lib/countries-data.ts` — hardcoded fallback list of 40+ countries with VAT rates, currency codes, regions, flag URLs
13. Create `src/lib/pricing.ts` — `computePricingTable()`, `applyRounding()`
14. Create `src/lib/timezone-country.ts` — static IANA → ISO2 mapping (~400 entries)
15. Create `src/lib/widget-gen.ts` — `generateWidgetJS(project, pricingData)`
16. Create API routes: `/api/prices`, `/api/validate`, `/api/projects`, `/api/projects/[id]`, `/api/export/[id]`, `/api/widget/[id]`
17. Create cron routes: `/api/cron/rates`, `/api/cron/vat`, `/api/cron/countries` (verify `CRON_SECRET` header)
18. Create `vercel.json` with cron configuration
19. Build shared UI components: Button, Input, Card, Badge, Toast, CodeBlock
20. Build feature components: PriceCalculatorInput, PricingTable, PricingTableCell
21. Build landing page `app/page.tsx` — hero + calculator + table + CTA card + footer
22. Build `/validate` page + VATValidatorForm component
23. Build `/pricing` page — static plan comparison table
24. Set up Supabase: run migration, configure Google OAuth in Supabase dashboard, add `app/auth/callback/route.ts`
25. Build `/dashboard` page + ProjectCard component + sidebar usage widget
26. Build `/project/new` page + TierEditor component
27. Build `/project/[id]` page — three tabs (Pricing, Widget, Settings)
28. Build WidgetPreview, EmbedCode, RoundingSettings components
29. Build `/settings` page
30. Add plan enforcement: Free tier = 1 project, no export, no widget (show upgrade CTAs)
31. `npm run build` — fix all TypeScript errors
32. Create `supabase/migrations/001_initial.sql`

## vercel.json (Cron Configuration)

```json
{
  "crons": [
    { "path": "/api/cron/rates", "schedule": "0 * * * *" },
    { "path": "/api/cron/vat", "schedule": "0 2 * * *" },
    { "path": "/api/cron/countries", "schedule": "0 3 * * 0" }
  ]
}
```

## Core Pricing Logic (`lib/pricing.ts`)

```typescript
export function computePricingTable(
  basePrice: number,
  baseCurrency: string,
  rates: Record<string, number>,    // from Frankfurter {EUR: 0.92, ...}
  vatRates: Record<string, number>, // from VATComply {DE: 0.19, ...}
  countries: CountryData[],
  overrides: Record<string, Record<number, number>>,
  settings: { roundingRule: string; excludedCountries: string[] },
  tiers: Tier[]
): PricingRow[] {
  // For each country: convert base price to local currency, add VAT, apply rounding
  // Group by region: Europe → Asia-Pacific → Americas → Other
  // Apply overrides on top of computed values
}

function applyRounding(value: number, rule: string): number {
  // 'none': return value
  // '.99': Math.floor(value) + 0.99
  // '.00': Math.round(value)
  // '.95': Math.floor(value) + 0.95
}
```

## Known Risks

1. **REST Countries API reliability:** Has had periodic outages. Fallback hardcoded list in `countries-data.ts` covers all 40+ target countries — this is the primary safety net.
2. **ipapi.co 1,000/day limit:** With DB counter + 900-call cutoff, this is safe. But if counter query fails, disable ipapi entirely as safest fallback.
3. **VATComply `/rates` coverage:** Only covers EU + select countries (not all 40+). Non-EU countries default to 0% VAT in VATComply — supplement with static rates in `countries-data.ts` for: Japan (10%), Australia (10%), NZ (15%), Singapore (9%), South Korea (10%), India (18%), etc.
4. **Frankfurter currency coverage:** ~32 currencies. Some countries (India INR ✓, South Korea KRW ✓, China CNY ✓) are covered. Verify at build time. If a target country's currency is missing, show "N/A" in that row.
5. **Widget static generation:** Serving widget JS from `/api/widget/[id]` as a dynamic route is simpler than writing static files. Set `Cache-Control: public, max-age=3600` header. This means stale widget data for up to 1 hour after save — acceptable for MVP.
6. **Free tier enforcement:** Must be enforced server-side in API routes (not just UI), checking `profiles.plan` against limits.
7. **Next.js fetch cache on Vercel:** `next: { revalidate }` caching works correctly on Vercel — this is the blessed approach for Next.js 15.

## Plugin Usage Notes

- **Builder:** Use `/feature-dev` for `/project/[id]` page (complex 3-tab layout with editable cells, widget preview, settings)
- **Builder:** Use `/feature-dev` for `lib/pricing.ts` + `lib/timezone-country.ts` (data-heavy, needs careful logic)
- **Builder:** Use `/frontend-design` skill for the landing page hero section and pricing table
- **Designer:** Aesthetic direction = **light-first, professional, financial-grade**. Clean white surfaces, slate borders, primary blue CTAs. No gradients, no dark mode on landing. Trust and precision over personality.
- **QA:** Run `silent-failure-hunter` on `src/app/api/validate/route.ts` and `src/lib/api/*.ts`
- **QA:** Run `code-reviewer` on `src/lib/pricing.ts`, `src/lib/widget-gen.ts`, `src/app/api/projects/[id]/route.ts`
