# Design Notes — PriceMap

## Design System Applied
- Color tokens: ✅ All 10 spec colors defined in `@theme` block (primary, bg, surface, border, text-primary, text-secondary, accent, success, error, warning). Added missing `--color-bg` token.
- Typography: ✅ DM Sans (heading, 400/600/700), Inter (body, 400/500), JetBrains Mono (mono, 400) loaded via `next/font/google`. All heading/body/small/mono sizes match spec exactly.
- Spacing: ✅ 4px base unit (Tailwind native). All pages use consistent multiples.
- Border radii: ✅ sm/4px, md/8px, lg/12px, full/9999px defined as `--radius-*` tokens.
- Animations: ✅ fast/120ms, normal/200ms, slow/350ms defined as `--transition-duration-*`. Added `fade-in-up`, `fade-in`, `check-pop` keyframes for page entrance and copy feedback.

## Changes Made

### Foundation (`globals.css`)
1. **globals.css** — Added `--color-bg: #FFFFFF` token. Added `fade-in-up`, `fade-in`, and `check-pop` keyframe animations for page entrance stagger and copy confirmation feedback.

### UI Components
2. **Button.tsx** — Added `focus-visible:ring-[3px] focus-visible:ring-primary/12` for keyboard accessibility. Added `active:scale-[0.97]` for press feedback. Replaced raw `blue-700`/`blue-800` hover/active colors with hex values `#1d4ed8`/`#1e40af` (darker shades of the primary `#2563EB`) for consistency. Added `hover:border-border/80` to secondary variant.
3. **Card.tsx** — Changed `transition-shadow` to `transition-all` for smoother hover effects including any future transform or border changes.
4. **CodeBlock.tsx** — Added focus-visible ring and rounded padding to Copy button. Added `check-pop` animation on "Copied!" confirmation.

### Feature Components
5. **PriceCalculatorInput.tsx** — Added focus ring (`focus:ring-[3px] focus:ring-primary/12`) and transition to currency select dropdown. Added `focus:z-10 focus:relative` to prevent ring clipping in the joined input group.
6. **PricingTable.tsx** — Changed region headers to uppercase tracking-wide `text-[13px]` for clearer visual hierarchy. Added `hover:bg-primary/[0.02]` row hover state with transition for better scan-ability.
7. **ProjectCard.tsx** — Added `hover:translate-y-[-1px]` for subtle lift effect on hover (pairs with Card's existing shadow hover).
8. **VATValidatorForm.tsx** — Added focus ring and transition to country prefix select dropdown.
9. **RoundingSettings.tsx** — Active radio option now highlights with `border-primary/30 bg-primary/[0.03]` to clearly indicate selection beyond just the radio dot.

### Pages
10. **Landing page (`/`)** — Increased hero padding (`pt-20 pb-14`). Added staggered `fade-in-up` entrance on heading (0ms), subline (80ms), and input (160ms). Added `fade-in-up` to pricing table section. CTA card gains hover shadow. CTA button uses consistent `#1d4ed8` hover color. Error dismiss link gets hover state. Footer links get `duration-fast` transition.
11. **Dashboard (`/dashboard`)** — PriceMap logo link gets `hover:text-primary` color shift. Settings link gets `duration-fast` transition. Project cards wrapped in staggered `fade-in-up` (60ms per card).
12. **Project new (`/project/new`)** — Form card gets `fade-in-up` entrance. Currency select gets focus ring.
13. **Project detail (`/project/[id]`)** — Tab buttons get `focus-visible:outline-none` for clean keyboard nav. Tab content area gets `fade-in` entrance. Increased content padding (`py-8`).
14. **Validate (`/validate`)** — Increased header padding (`pt-16 pb-10`). Added staggered `fade-in-up` on heading and subtitle. Back link gets `duration-fast`.
15. **Pricing (`/pricing`)** — Increased header padding (`pt-16 pb-10`). Added staggered `fade-in-up` to header text and plan cards (80ms offset per card). Plan cards get `hover:shadow-[0_2px_8px_rgba(0,0,0,0.06)]` hover effect. CTA buttons get `active:scale-[0.97]` press feedback and consistent `#1d4ed8` hover color.
16. **Settings (`/settings`)** — Content area gets `fade-in-up` entrance. Profile rows get subtle `border-b border-border/50` divider.

## Responsive Status
| Page | Desktop | Mobile (390px) |
|------|---------|----------------|
| `/` | ✅ | ✅ Input stacks naturally, table scrolls horizontally |
| `/dashboard` | ✅ | ✅ Grid collapses to single column, sidebar below main |
| `/project/new` | ✅ | ✅ Form is max-w-lg, single column |
| `/project/[id]` | ✅ | ✅ Tabs stack, table scrolls, widget grid collapses |
| `/validate` | ✅ | ✅ Form is max-w-lg, result card is full width |
| `/pricing` | ✅ | ✅ Plan cards stack to single column on mobile |
| `/settings` | ✅ | ✅ Cards are max-w-lg, single column |

## Microinteractions Added
- **Page entrance stagger**: Hero text and input fade-in-up with 80ms stagger delays on landing, validate, and pricing pages
- **Card entrance stagger**: Dashboard project cards and pricing plan cards animate in with 60-80ms stagger
- **Button press feedback**: All buttons scale to 0.97 on active/click via `active:scale-[0.97]`
- **Focus rings**: All buttons, inputs, and selects show a 3px primary/12 ring on keyboard focus
- **Row hover**: Pricing table rows highlight with subtle blue tint on hover
- **Card hover lift**: Project cards translate up 1px on hover (combined with Card shadow)
- **Copy confirmation**: CodeBlock "Copied!" text pops in with scale animation
- **Error entrance**: Error states slide down with `slide-down` animation
- **CTA hover shadow**: Landing page CTA card gains shadow on hover
- **Selected state highlight**: Rounding rule options highlight border and background when active

## Build Status
- After design pass: ✅ PASS (0 TypeScript errors, all 16 pages built)
