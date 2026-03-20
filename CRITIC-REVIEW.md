# Critic Review — PriceMap

## Score Summary
| Dimension        | Score | Notes |
|-----------------|-------|-------|
| Market          | 7/10  | Real pain, clear buyers, realistic $19/mo price vs $49+ alternatives |
| Differentiation | 7/10  | "Display-only" widget angle is smart; RateRadar adjacency noted |
| Product Flow    | 8/10  | 3 steps to value, no signup — landing page IS the demo |
| Technical       | 7/10  | All 4 APIs verified in catalog; VAT coverage gap beyond EU |
| Design          | 7/10  | Intentional light-mode for financial tool; DM Sans + Inter is safe but common |
| **TOTAL**       | **36/50** | |

## Detailed Findings

### Market (7/10)

The buyer is real: indie SaaS founders and course creators who sell globally but only show USD pricing. The "15–30% lost international conversions" pain is documented and credible. $19/mo is well-positioned below Quaderno ($49/mo) and Paddle (5% revenue share). Distribution via SEO ("how to charge VAT in Europe for SaaS") and indie hacker communities is plausible.

What holds this back from 8: the "display-only" positioning is a double-edged sword. Users who are sophisticated enough to care about multi-currency pricing may want compliance/filing too, and PriceMap explicitly doesn't do that. Some will see it as half a solution. The spec handles this well by positioning against the compliance tools on price, but the risk of "why bother with just display?" remains.

Current alternatives beyond the named competitors: Parity (PPP-adjusted pricing, free), manual Wise/XE conversion, hardcoded price tables. The embeddable widget is the key upgrade over spreadsheet workflows.

### Differentiation (7/10)

The unique angle — "we show the right number, we don't touch payments" — is well-articulated and genuinely lighter than alternatives. The embeddable widget is the real differentiator; most existing tools are dashboards, not embeddable components.

**Portfolio adjacency flag:** RateRadar ("real-time currency monitoring dashboard for small businesses") shares the Frankfurter API as a core dependency and targets a related audience. Not a duplicate — RateRadar monitors/alerts on exchange rate shifts; PriceMap converts prices for display with VAT. Different mechanisms. But two products in the portfolio anchored on Frankfurter exchange rates is worth tracking.

No other portfolio overlap. DemoSeed (fake data), IsItUp (uptime), TeamZones (timezones), LabelReady (nutrition labels), AllClear (sanctions), BuildCast (weather), HolidayGrid (holidays), ZipScope (demographics) are all distinct.

Specific competitors: Parity (free, PPP-only, no VAT), Quaderno (full compliance, $49+), Paddle (payment processor with localized pricing, 5% rev share), manual spreadsheets. PriceMap sits in a gap none of these fill well.

### Product Flow (8/10)

Onboarding steps to value: **3**

1. Type a price
2. Press Enter
3. See the pricing table with 40+ countries

No signup, no configuration, no waiting. The landing page is the product demo — users experience full value before any auth wall. This is textbook product-led growth. The export/widget paywall is placed correctly after the "aha" moment.

The authenticated flows (project creation, widget embedding, VAT validation) are also well-structured with reasonable step counts. The auto-creation of a project from the landing page calculation is a smart retention hook.

### Technical Feasibility (7/10)

**API Verification against API-CATALOG.md:**

| API | In Catalog? | Auth Match? | Rate Limit Match? | Notes |
|-----|-------------|-------------|-------------------|-------|
| VATComply (`/rates`) | ✅ Yes | ✅ None | ✅ Unknown — spec caches 1 call/day | OK |
| VATComply (`/vat`) | ✅ Yes | ✅ None | ✅ Unknown — spec throttles to 1 req/sec | OK |
| Frankfurter (`/latest`) | ✅ Yes | ✅ None | ✅ Unlimited | OK |
| REST Countries (`/all`) | ✅ Yes | ✅ None | ✅ Unknown — spec caches 1 call/week | OK |
| ipapi.co | ✅ Yes | ✅ None | ✅ 1,000/day — spec disables at 900 | OK |

All APIs verified. Auth methods correct. No credit card required. Caching strategy is aggressive and well-thought-out — at 10,000 users, total daily server-side API calls would stay under 50. The rate limit safety margins are realistic.

**Critical gap — non-EU tax rates:** The spec claims "tax-correct pricing for 40+ countries" but VATComply's catalog entry says "VAT rates by country + EU validation." VATComply primarily covers EU VAT. The spec mentions Japan 10% CT, but VATComply won't provide Japan's consumption tax. Non-EU countries with GST/CT (Australia 10%, Japan 10%, Canada 5-15% by province, India 18%, Singapore 9%, etc.) need a separate data source or hardcoded table. The spec says VATComply provides rates for "EU countries and selected others" without specifying what "selected others" means. This needs to be addressed explicitly — likely a hardcoded fallback table for ~15 major non-EU markets.

The caching architecture, widget pre-generation, and performance targets (<500ms compute, <50KB widget) are all realistic and well-specified.

### Design Coherence (7/10)

Light mode default is the right call for a financial/pricing tool. The palette (#2563EB primary blue, #059669 accent green, white/slate surfaces) reads as professional and trustworthy — appropriate for the "money tool" category. The spec correctly avoids dark mode as default.

JetBrains Mono for price columns is a good typographic choice — monospace prices align naturally and feel precise.

DM Sans + Inter is a very safe combination. It works fine but won't make anyone look twice. This is a "correct" design system rather than an "inspired" one — which may be exactly right for a financial tool where trust matters more than personality. The component library is thorough (buttons, inputs, cards, badges, toasts, code blocks all specified).

The pricing table design (zebra rows, region group headers, flag + country + currency + price columns) is well-specified and intentional for the use case.

## Issues to Address

1. **Non-EU tax rate source is unspecified.** The spec claims 40+ countries with correct tax but VATComply only reliably covers EU VAT. Explicitly define how non-EU GST/CT rates (Japan, Australia, Canada, India, Singapore, etc.) are sourced — likely a hardcoded reference table. Without this, the "40+ countries" claim is overcounting or showing 0% tax for non-EU markets.

2. **RateRadar portfolio adjacency.** Both products are anchored on Frankfurter exchange rates for small business audiences. Not a duplicate, but track whether these products cannibalize each other's positioning. Consider whether RateRadar's "rate alert" feature (deferred to PriceMap v2) creates confusion.

3. **VATComply `/rates` endpoint behavior is assumed, not documented.** The spec assumes this endpoint returns structured VAT rates per country. Verify the actual response format before build. If the endpoint returns only EU rates, the "40+ countries" onboarding promise breaks on first impression (users would see 27 EU countries + some with 0% tax — underwhelming vs "40+").

## Verdict Rationale

PriceMap targets a genuine pain point with a clear buyer persona and realistic $19/mo pricing below established alternatives. The product flow is excellent — 3 steps to value with no signup wall. All four APIs are verified in the catalog with correct auth and workable rate limits. The caching architecture is sound. The main weakness is the unspecified source for non-EU tax rates, which is fixable by adding a hardcoded reference table for ~15 major non-EU markets. The RateRadar adjacency is worth monitoring but doesn't constitute a duplicate. Design is intentional and appropriate. No dimension falls below 6; total meets the threshold.

VERDICT: PROCEED