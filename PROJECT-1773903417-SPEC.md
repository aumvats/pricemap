# PriceMap — Product Specification

> See your price everywhere. Enter your product price, get tax-correct pricing for 40+ countries with an embeddable widget — in seconds.

---

## 1. Product Overview

PriceMap converts a base product price into a complete, tax-correct pricing table for 40+ countries — with live exchange rates, correct VAT/GST percentages, country flags, and local currency formatting — in under 3 seconds. It targets indie SaaS founders, course creators, and digital product sellers who currently either skip multi-currency pricing entirely (losing 15–30% of international conversions) or waste hours building spreadsheets that go stale within a week. The core output is a lightweight embeddable widget: one script tag on your pricing page and every visitor automatically sees the price in their own currency with correct tax. Unlike Quaderno ($49/mo+) or Paddle (5% revenue share), PriceMap doesn't touch payments or tax filing — it solves the display problem: showing the right number before a visitor clicks "Buy."

---

## 2. Target Personas

| Persona | Role | Core Pain | Price Sensitivity | First "Aha" Moment |
|---------|------|-----------|-------------------|---------------------|
| **Indie SaaS Founder** | Solo founder running a B2B tool ($5K–$50K MRR), sells globally | "I know I'm losing European customers because my pricing page only shows USD, but I have no idea what to charge with VAT in 27 EU countries." | Already pays $20–100/mo for Stripe, Vercel, Plausible. Will expense $19/mo instantly if it lifts conversions. | Types "$49" → instantly sees €46.83 (Germany, 19% VAT), £42.35 (UK, 20% VAT), ¥7,240 (Japan, 10% CT) and thinks "this would take me 3 hours in a spreadsheet." |
| **Course Creator / Info-Product Seller** | Sells online courses or templates on their own site (Kajabi, Teachable, custom) | "International buyers DM me asking 'what's that in euros?' and I guess — I'm definitely losing sales." | Tight margins. Won't pay $49/mo for Quaderno but would pay $9–19/mo for something focused. | Sees the embeddable widget preview showing localized prices and realizes every visitor would automatically see the right number without any custom code. |
| **Freelance Web Developer** | Builds marketing sites and SaaS landing pages for clients | "Every client asks for multi-currency pricing and I spend hours researching VAT rates and building custom conversion tables." | Bills $100–200/hr. A $19/mo tool that saves 2 hours per client project = instant ROI. Expenses it. | Generates a complete pricing table with widget code, copies the script tag into a client's Next.js site, and sees it working in under 5 minutes. |

---

## 3. API Integrations

### VATComply
- **Base URL:** `https://api.vatcomply.com`
- **Auth:** None
- **Rate limit:** ~1,000 req/day (no auth, cached daily)
- **Data provided:** VAT/GST rates for EU countries and selected others; EU VAT number validation returning company name, address, and validity status.
- **Product usage:**
  - `/rates` endpoint fetched once daily by a server-side cron, cached 24 hours in edge KV. Provides the VAT rate column in every pricing table.
  - `/vat?vat_number=XX123456789` called on-demand when a user validates a client's VAT number on the `/validate` page.
- **Failure mode:** Serve last cached rates (stale but valid — VAT rates change at most once per year on January 1). Show a subtle "Rates as of [date]" badge on the pricing table. VAT validation shows a yellow banner: "Validation temporarily unavailable — try again in a few minutes" with a retry button.

### Frankfurter
- **Base URL:** `https://api.frankfurter.app`
- **Auth:** None
- **Rate limit:** Unlimited
- **Data provided:** Real-time and historical ECB exchange rates for 30+ currencies (EUR, USD, GBP, JPY, CHF, CAD, AUD, etc.).
- **Product usage:**
  - `/latest?from=USD` fetched hourly by server-side cron, cached 1 hour. Provides exchange rates for converting base price to every local currency.
  - Core math: `local_price = base_price × exchange_rate`. This powers the "Local Price" column.
- **Failure mode:** Serve last cached rates with a timestamp badge. Exchange rates move slowly for major currencies, so 1-hour-stale data is still useful. Core functionality continues uninterrupted.

### REST Countries
- **Base URL:** `https://restcountries.com/v3.1`
- **Auth:** None
- **Rate limit:** ~1,000 req/day (no auth, static data cached weekly)
- **Data provided:** Country names, ISO 3166-1 alpha-2 codes, flag SVGs, currency names/symbols, regions, subregions.
- **Product usage:**
  - `/all?fields=name,cca2,flags,currencies,region` fetched once, cached 7 days (refreshed weekly by cron).
  - Provides flag images, currency symbols (€, £, ¥), and region grouping (Europe, Asia-Pacific, Americas) for the pricing table UI.
  - Maps ISO codes between VATComply and Frankfurter responses to merge data correctly.
- **Failure mode:** Serve from long-lived cache. Country data is 100% static, so week-old cache is fully correct. If cache is somehow empty (cold start), display country ISO codes as text badges instead of flags.

### ipapi.co (Fallback Only)
- **Base URL:** `https://ipapi.co`
- **Auth:** None
- **Rate limit:** 1,000 req/day free
- **Data provided:** Visitor's country, city, timezone from IP address.
- **Product usage:**
  - Server-side fallback only — used when browser `Intl.DateTimeFormat().resolvedOptions().timeZone` returns an ambiguous timezone shared across multiple countries.
  - Called at most once per new visitor session; result cached in `localStorage` for 7 days.
  - NOT used in the embeddable widget (widget uses pure browser-side timezone → country mapping).
- **Failure mode:** Fall back entirely to browser timezone detection (accurate for 90%+ of visitors). User can always manually select their country from a dropdown. Track daily usage server-side; disable fallback calls at 900/day to stay safely within limits.

### API Economics Assessment

All four APIs require no credit card. Core data (VAT rates, exchange rates, country metadata) is aggressively cached:

| API | Calls per Day (Server) | Free Limit | Users Before Exhaustion |
|-----|----------------------|------------|------------------------|
| VATComply `/rates` | 1 (daily cache refresh) | Unknown (likely thousands) | 100,000+ |
| Frankfurter `/latest` | 24 (hourly refresh) | Unlimited | Unlimited |
| REST Countries `/all` | 0.14 (weekly refresh) | Unknown (likely thousands) | Unlimited |
| ipapi.co | ~0.1 per new visitor session (fallback) | 1,000/day | ~10,000 daily visitors |
| VATComply `/vat` validation | 1 per user validation request | Unknown | Throttled to 1 req/sec from our proxy |

No pricing tier requires a paid API plan. Even at 10,000 active users, total daily API calls from our server would be under 50.

---

## 4. Core User Flows

### Onboarding Flow (3 Steps to Value — No Signup)

1. **User types a price.** Landing page has a single oversized input centered below the hero: "Enter your price." Currency dropdown defaults to USD (auto-detected from browser locale). User types "49" and presses Enter.
2. **System generates the pricing table.** In <500ms, a table of 40+ countries appears with staggered row animation (30ms per row). Columns: Flag, Country, Local Price, VAT %, Total with Tax, Currency Code. Grouped by region (Europe, Asia-Pacific, Americas, Other).
3. **User sees the value.** Scrolls the table. At the bottom, a CTA card: "Put this on your website → Get the embeddable widget" links to signup. No paywall on viewing the table — the table itself is the marketing.

Time to value: under 10 seconds. No signup, no configuration, no waiting.

### Flow 2: Create a Pricing Project

1. User signs up (Google OAuth or email magic link — one click).
2. Redirected to `/dashboard`. First project auto-created from their landing page calculation.
3. User clicks into the project → sees full pricing table with edit controls.
4. Enters up to 3 pricing tiers (e.g., "Starter $29", "Pro $49", "Team $99").
5. Table regenerates showing all tiers side by side for every country.
6. User clicks "Widget" tab → sees live preview + embed code.
7. Copies `<script>` tag and `<div data-pricemap>` into their site.
8. Widget goes live immediately — visitors see localized prices.

### Flow 3: Validate a VAT Number

1. User navigates to `/validate` (public page, no auth needed).
2. Types a VAT number (e.g., "DE123456789"). Country prefix auto-detected.
3. System calls VATComply → displays result card: Valid/Invalid, company name, address.
4. User clicks "Copy" → structured text for their invoice records.

---

## 5. Design System

The design matches the audience — professional digital sellers who value clarity and trust. Light mode is the default. Financial and pricing tools need to feel open, precise, and authoritative — not moody or playful.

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

### Page-by-Page Layout

#### Landing / Price Calculator (`/`)

- **Hero section:** Large heading "See your price everywhere" in DM Sans 700, 32px. Subline: "Enter your product price. Get tax-correct pricing for 40+ countries in seconds." in Inter 400, 15px, text-secondary color.
- **Price input (signature element):** Centered, oversized input (48px height, 480px max-width). White bg, slate-200 border, 8px radius. Currency dropdown (USD/EUR/GBP/etc.) embedded left of input. Primary blue "Calculate" button right-aligned.
- **Pricing table:** Full-width below the input. Animated row-by-row appearance (30ms stagger). Region group headers ("Europe", "Asia-Pacific", "Americas") as sticky dividers with surface bg and 600-weight DM Sans text. Columns: Flag (24px SVG), Country (body font), Currency Code (mono, text-secondary), Local Price (mono, right-aligned), VAT % (body, text-secondary), Total with Tax (mono, 600-weight, text-primary). Zebra-striped rows alternating white and surface.
- **CTA card:** Below the table. Surface bg, 12px radius, primary-colored left border (4px). Text: "Put this on your website → Embed a widget that shows the right price to every visitor." Blue "Get Started Free →" button.
- **Footer:** Minimal. Links to `/validate`, `/pricing`, "About." Text-secondary color.

#### Dashboard (`/dashboard`)

- **Header bar:** "Your Projects" in h2 + "New Project +" button (primary).
- **Project cards:** 2-column grid (single column on mobile). Each card: white bg, border, 12px radius. Shows project name (h3), base price in mono, country count badge, last updated date (small, text-secondary), status pill (Active = success bg at 10% + success text, Draft = warning).
- **Right sidebar (collapsible on <1024px):** Usage card showing projects used vs. plan limit, plan badge (Free/Pro/Business), "Upgrade" link if on Free.

#### Project Detail (`/project/:id`)

- **Top bar:** Project name (editable inline on click), base currency dropdown, "Save" button (primary). Last updated timestamp (small, text-secondary).
- **Tab bar:** "Pricing Table" | "Widget" | "Settings" — underline-style tabs with primary color active indicator (2px bottom border).
- **Pricing Table tab:** Full pricing grid. Tier columns side by side if multiple tiers. Click any "Total with Tax" cell to override (inline edit — cell bg changes to blue at 5% opacity, blue border). Override cells show a small blue dot indicator.
- **Widget tab:** Split layout. Left: live widget preview in an iframe-style container with device-frame mockup. Right: configuration (theme toggle light/dark, copy-able code block with embed snippet). Code block: slate-900 bg, mono font, 12px radius, "Copy" button top-right with checkmark animation on copy.
- **Settings tab:** Rounding rules radio (Round to .99 / .00 / .95 / No rounding). Excluded countries multi-select. Custom VAT override table (country + custom rate).

#### VAT Validator (`/validate`)

- **Public page, no auth.** Acts as a free tool and SEO landing page.
- **Input area:** Single row — country prefix dropdown (auto-fills from first 2 characters) + VAT number input (mono font) + "Validate" button (primary).
- **Result card:** Appears below input with 200ms slide-down animation. Valid = success left-border + green checkmark badge + company name + address + country flag. Invalid = error left-border + red X badge + format hint. API error = warning left-border + yellow exclamation + "Try again" button.
- **Upsell:** Below result, subtle text: "Need VAT validation in your app? Check out PriceMap Pro →"

### Component Library

- **Buttons:** Primary (#2563EB fill, #FFFFFF text), Secondary (#FFFFFF fill, #E2E8F0 border, #0F172A text), Ghost (transparent, #64748B text). All: 40px height, 8px radius, 500-weight Inter text, 120ms hover transition.
- **Inputs:** #FFFFFF bg, #E2E8F0 border, #0F172A text. 40px height, 8px radius. Focus: #2563EB border + ring `0 0 0 3px rgba(37, 99, 235, 0.12)`.
- **Cards:** #FFFFFF bg, #E2E8F0 border, 12px radius. Hover: shadow `0 1px 3px rgba(0, 0, 0, 0.08)`, 200ms transition.
- **Pricing Table:** Zebra rows (#FFFFFF / #F8FAFC). Fixed header row with #F8FAFC bg and 600-weight text. Flag columns 32px wide. Price columns right-aligned in JetBrains Mono.
- **Badges/Pills:** 24px height, 9999px radius. Semantic bg at 10% opacity with matching 600-weight text. Variants: success (green), warning (amber), error (red), info (blue).
- **Toasts:** Bottom-right stack. #FFFFFF bg, #E2E8F0 border, 8px radius, colored left-border (4px). Auto-dismiss 3s, slide-in from right 200ms.
- **Code Block:** #0F172A bg, #F8FAFC text, JetBrains Mono 14px, 12px radius, 16px padding. "Copy" button (#FFFFFF text, ghost style) positioned top-right.

---

## 6. Routes

| Path | Page Name | Auth Required | Description |
|------|-----------|---------------|-------------|
| `/` | Landing + Calculator | No | Hero, price input, instant pricing table preview, signup CTA |
| `/dashboard` | Dashboard | Yes | User's pricing projects, usage stats, quick actions |
| `/project/new` | New Project | Yes | Create pricing project — name, currency, tiers |
| `/project/:id` | Project Detail | Yes | Pricing table, widget config, project settings |
| `/validate` | VAT Validator | No | Free EU VAT number validation tool (SEO landing page) |
| `/pricing` | Pricing Page | No | Plan comparison table with upgrade flow |
| `/settings` | Account Settings | Yes | Profile, plan management, billing |

---

## 7. Pricing

| | **Free — $0/mo** | **Pro — $19/mo** | **Business — $39/mo** |
|---|---|---|---|
| Projects | 1 | 3 | Unlimited |
| Pricing tiers per project | 1 | 3 | 3 |
| Pricing table | View only (no export) | Full table + export (JSON, CSV) | Full table + export |
| Embeddable widget | No | Yes (1 domain per project) | Yes (unlimited domains) |
| VAT number validation | 5 per day | 50 per day | 200 per day |
| Exchange rate refresh | Daily | Hourly | Hourly |
| Price overrides | No | Yes | Yes |
| Rounding rules | No | Yes | Yes |
| Remove PriceMap branding | No | No | Yes |
| Rate change alerts (email) | No | No | Yes (>5% shift) |
| Support | Community | Email (48h) | Priority (12h) |

**Who each tier is for:**

- **Free:** One-off lookups. Someone researching what to charge in Europe. Tests the product, hits the export/widget wall, upgrades.
- **Pro:** Indie founders with 1–3 products selling internationally. The widget is the upgrade trigger — seeing "Get Widget" grayed out on Free converts them.
- **Business:** Agencies and freelance developers managing pricing for multiple clients. White-label widget and unlimited projects justify the premium.

Annual billing: 2 months free ($15.83/mo Pro, $32.50/mo Business).

---

## 8. Key User Flows (Detailed)

### 8.1 First Visitor → First Pricing Table

1. Lands on `/` via organic search ("how much to charge VAT in Europe SaaS") or Product Hunt.
2. Sees hero text + price input. Types "49", USD is pre-selected. Presses Enter.
3. System reads cached exchange rates (Frankfurter) + cached VAT rates (VATComply) + cached country metadata (REST Countries). Computes 40+ prices in <500ms — all arithmetic, no API calls.
4. Pricing table animates in with 30ms row stagger. Europe section first (most VAT-relevant).
5. User scrolls. Notices German price is €46.83 incl. 19% VAT. UK is £42.35 incl. 20% VAT. Japan is ¥7,240 incl. 10% CT.
6. **Error state — cache cold (first deploy):** Skeleton rows pulse for 1–2s while edge function fetches rates. Table populates as soon as data arrives. Never show an empty table.
7. Clicks "Export as JSON" → modal: "Create a free account to export." Google OAuth button.
8. Signs up (one click) → JSON downloads immediately (no delay, no second paywall).
9. Redirected to `/dashboard`. First project auto-created from their calculation, named "My Product — $49 USD."
10. Toast: "Your pricing project is ready. Add more tiers or grab the widget."

### 8.2 Returning User → Embed Widget on Website

1. Opens `/dashboard` → sees their project card with "Last updated 2 hours ago" and exchange rate timestamp.
2. Clicks into project → "Widget" tab.
3. Sees a live preview: a mockup of their pricing page with a localized price badge. Preview auto-detects their own country and shows their local price.
4. Selects widget theme: Light (default) or Dark.
5. Copies embed code: two lines — a `<script>` tag and a `<div data-pricemap>` placeholder.
6. Pastes into their website's pricing page HTML.
7. Deploys their site. Visits from a German IP (or VPN). Sees "€46,83 inkl. MwSt." instead of "$49."
8. **Error state — widget script fails to load (CDN issue):** The `<div data-pricemap>` remains empty and invisible (no broken UI, no layout shift). User's existing hard-coded prices remain visible. Widget includes an `onerror` callback that logs the failure to PriceMap's dashboard so the user gets a notification.
9. **Error state — timezone detection ambiguous:** Widget falls back to showing USD price with a small "Select your country" dropdown.

### 8.3 VAT Validation for B2B Invoice

1. User (or anonymous visitor) navigates to `/validate`.
2. Types "DE" — country dropdown auto-selects Germany flag, cursor moves to number field.
3. Types "123456789" and presses Enter.
4. System proxies to VATComply `/vat?vat_number=DE123456789`. Response in <1s.
5. **Happy path:** Green result card appears (200ms slide-down): "Valid — Acme GmbH, Friedrichstraße 123, 10117 Berlin, Germany." Company name, address, country flag, green checkmark.
6. **Error state — invalid number:** Red result card: "Invalid VAT number. Expected format for Germany: DE followed by 9 digits." Shows example format.
7. **Error state — VATComply down:** Yellow result card: "Validation service temporarily unavailable. Please try again in a few minutes." Retry button. Does not show a generic error.
8. User clicks "Copy" → clipboard gets: `VAT: DE123456789 | Status: Valid | Company: Acme GmbH | Address: Friedrichstraße 123, 10117 Berlin, Germany`
9. Pastes into their invoice or accounting tool.

### 8.4 Price Override for Psychological Pricing

1. User opens their project → Pricing Table tab.
2. Notices Germany shows €46.83. Wants to round to €46.99 for psychological pricing.
3. Clicks the €46.83 cell → cell enters edit mode (blue border, blue 5% bg).
4. Types "46.99" → presses Enter. Cell shows €46.99 with a small blue dot indicator (means "overridden").
5. Hover on blue dot shows tooltip: "Manual override. Auto-calculated: €46.83."
6. System saves the override. Widget and exports will use €46.99 for Germany.
7. **Undo:** Click the blue dot → "Reset to auto-calculated" option.

---

## 9. Technical Constraints

### Performance Targets

- Pricing table computation: <500ms for 40+ countries (pure arithmetic on cached data, no API calls at render time)
- Landing page LCP: <1.5s on slow 3G
- Widget script load: <50KB gzipped, <100ms parse time (vanilla JS, no framework)
- Widget data inline: Widget embeds the pricing JSON directly — zero runtime API calls
- VAT validation round-trip: <2s (VATComply API + our proxy). 5s timeout, then show error state.
- Dashboard page load: <2s on broadband

### Data Handling

- **Client-side:** Price calculation (multiplication + rounding), country sorting/filtering, table rendering, widget country detection via `Intl.DateTimeFormat().resolvedOptions().timeZone`
- **Server-side (Next.js API routes / edge functions):** API cache refresh crons (VATComply daily, Frankfurter hourly, REST Countries weekly), VAT validation proxy, widget script generation, user auth and project CRUD
- **Static generation:** Widget JS files are pre-generated at project save time. Each project gets a unique widget script URL (e.g., `/w/abc123.js`) served from CDN with pricing data inlined.

### Caching Strategy

| Data | Cache Duration | Refresh Trigger | Storage |
|------|---------------|-----------------|---------|
| Exchange rates (Frankfurter) | 1 hour | Hourly cron | Edge KV / server memory |
| VAT rates (VATComply) | 24 hours | Daily cron | Edge KV / server memory |
| Country metadata (REST Countries) | 7 days | Weekly cron | Edge KV / server memory |
| Widget pricing data | Until project is re-saved | User clicks "Save" | Static CDN |
| Visitor country (ipapi.co fallback) | 7 days | Per new session | localStorage |

### Rate Limit Strategy

- **VATComply `/rates`:** 1 call/day from our server. Zero concern.
- **VATComply `/vat` validation:** Throttled to 1 req/sec from our proxy. Queue concurrent requests. User-facing limit: 5/50/200 per day by plan tier.
- **Frankfurter:** Unlimited. No throttling.
- **REST Countries:** 1 call/week. Zero concern.
- **ipapi.co:** Track daily usage server-side. Disable fallback at 900 calls/day (safety margin below 1,000 limit). Rely solely on browser timezone detection beyond that.

### Persistence

- **User data** (accounts, projects, pricing overrides, settings): Supabase PostgreSQL
- **Cached API responses:** Vercel Edge KV or in-memory server cache with TTL
- **Widget scripts:** Static files on Vercel CDN, regenerated on project save
- **No sensitive data stored** — no payment card info, no customer PII beyond email and project names

---

## 10. v1 vs v2 Scope

### v1: Build This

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

### v2: Deferred

- Business tier ($39/mo) with white-label widget and unlimited projects
- Historical exchange rate trends (sparkline per currency over 30 days)
- Rate change email notifications (alert when a major currency shifts >5%)
- Purchasing Power Parity suggestions ("In India, $49 feels like $190 — consider a 60% discount")
- A/B test different price points by country
- REST API endpoint for programmatic access to pricing data
- Stripe integration (auto-sync prices to Stripe product catalog)
- Team features (shared projects, role-based access, activity log)
- Custom CSS theming for widget branding
- CLI tool: `npx pricemap generate --price 49 --currency USD --format json`

**v1 ships when:** A user can enter a price, see a full localized pricing table with correct VAT, export it, and embed a working widget on their website — all within a single session.

**v2 begins when:** 50+ Pro subscribers validate that the core pricing table + widget delivers enough value to retain monthly.
