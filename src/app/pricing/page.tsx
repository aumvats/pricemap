import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Pricing — PriceMap",
  description:
    "Simple pricing for global price display. Free to start, Pro for embeddable widgets.",
};

const plans = [
  {
    name: "Free",
    price: "$0",
    period: "/mo",
    description: "Perfect for one-off lookups and testing",
    features: [
      "1 project",
      "1 pricing tier per project",
      "View pricing table",
      "5 VAT validations/day",
      "Daily exchange rates",
    ],
    limitations: [
      "No export (JSON/CSV)",
      "No embeddable widget",
      "No price overrides",
      "No rounding rules",
    ],
    cta: "Get Started Free",
    ctaLink: "/dashboard",
    highlight: false,
  },
  {
    name: "Pro",
    price: "$19",
    period: "/mo",
    description: "For indie founders selling internationally",
    features: [
      "3 projects",
      "3 pricing tiers per project",
      "Full table + export (JSON, CSV)",
      "Embeddable widget (1 domain/project)",
      "50 VAT validations/day",
      "Hourly exchange rates",
      "Price overrides",
      "Rounding rules",
      "Email support (48h)",
    ],
    limitations: [],
    cta: "Upgrade to Pro",
    ctaLink: "/dashboard",
    highlight: true,
    annual: "$15.83/mo billed annually (2 months free)",
  },
];

export default function PricingPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="pt-16 pb-10 px-4 text-center">
        <Link
          href="/"
          className="text-sm text-text-secondary hover:text-text-primary transition-colors duration-fast mb-6 inline-block"
        >
          ← Back to PriceMap
        </Link>
        <h1
          className="font-heading font-bold text-[32px] text-text-primary mb-3"
          style={{ animation: "fade-in-up 500ms ease-out both" }}
        >
          Simple, transparent pricing
        </h1>
        <p
          className="text-text-secondary text-[15px] max-w-lg mx-auto"
          style={{ animation: "fade-in-up 500ms ease-out 80ms both" }}
        >
          Start free. Upgrade when you need the widget.
        </p>
      </header>

      <main className="flex-1 px-4 pb-16">
        <div className="max-w-3xl mx-auto grid md:grid-cols-2 gap-6">
          {plans.map((plan, i) => (
            <div
              key={plan.name}
              className={`bg-white border rounded-lg p-6 transition-all duration-normal hover:shadow-[0_2px_8px_rgba(0,0,0,0.06)] ${
                plan.highlight
                  ? "border-primary ring-2 ring-primary/10"
                  : "border-border"
              }`}
              style={{ animation: `fade-in-up 400ms ease-out ${i * 80}ms both` }}
            >
              <div className="flex items-center gap-2 mb-3">
                <h2 className="font-heading font-semibold text-xl text-text-primary">
                  {plan.name}
                </h2>
                {plan.highlight && <Badge variant="info">Popular</Badge>}
              </div>
              <div className="flex items-baseline gap-1 mb-2">
                <span className="font-heading font-bold text-3xl text-text-primary">
                  {plan.price}
                </span>
                <span className="text-text-secondary text-sm">
                  {plan.period}
                </span>
              </div>
              {plan.annual && (
                <p className="text-xs text-text-secondary mb-3">
                  {plan.annual}
                </p>
              )}
              <p className="text-text-secondary text-sm mb-5">
                {plan.description}
              </p>

              <Link
                href={plan.ctaLink}
                className={`block w-full text-center h-10 leading-10 rounded-md font-medium text-[15px] transition-all duration-fast active:scale-[0.97] ${
                  plan.highlight
                    ? "bg-primary text-white hover:bg-[#1d4ed8]"
                    : "bg-white text-text-primary border border-border hover:shadow-sm hover:border-border/80"
                }`}
              >
                {plan.cta}
              </Link>

              <ul className="mt-6 space-y-2.5">
                {plan.features.map((f) => (
                  <li
                    key={f}
                    className="flex items-start gap-2 text-sm text-text-primary"
                  >
                    <span className="text-success mt-0.5 flex-shrink-0">✓</span>
                    {f}
                  </li>
                ))}
                {plan.limitations.map((f) => (
                  <li
                    key={f}
                    className="flex items-start gap-2 text-sm text-text-secondary"
                  >
                    <span className="text-text-secondary mt-0.5 flex-shrink-0">—</span>
                    {f}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </main>

      <footer className="border-t border-border py-6 px-4">
        <div className="max-w-4xl mx-auto flex flex-wrap items-center justify-center gap-6 text-sm text-text-secondary">
          <Link href="/" className="hover:text-text-primary transition-colors">
            Home
          </Link>
          <Link
            href="/validate"
            className="hover:text-text-primary transition-colors"
          >
            VAT Validator
          </Link>
          <span>© {new Date().getFullYear()} PriceMap</span>
        </div>
      </footer>
    </div>
  );
}
