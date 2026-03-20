"use client";

import { useState } from "react";
import { PriceCalculatorInput } from "@/components/features/PriceCalculatorInput";
import { PricingTable } from "@/components/features/PricingTable";
import { computePricingTable } from "@/lib/pricing";
import type { PricingData, PricingRow, Tier } from "@/types";
import Link from "next/link";

export default function LandingPage() {
  const [rows, setRows] = useState<PricingRow[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [tiers, setTiers] = useState<Tier[]>([]);
  const [error, setError] = useState<string | null>(null);

  const handleCalculate = async (price: number, currency: string) => {
    setIsLoading(true);
    setError(null);
    setRows([]);

    const tier: Tier = { name: `$${price}`, price };
    setTiers([tier]);

    try {
      const res = await fetch(`/api/prices?base=${currency}`);
      if (!res.ok) throw new Error("Failed to load pricing data");

      const data: PricingData = await res.json();

      const computedRows = computePricingTable(
        price,
        currency,
        data.rates,
        data.vatRates,
        data.countries,
        {},
        { roundingRule: "none", excludedCountries: [] },
        [tier]
      );

      setRows(computedRows);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Hero */}
      <header className="pt-20 pb-14 px-4 text-center">
        <h1
          className="font-heading font-bold text-[32px] text-text-primary mb-3"
          style={{ animation: "fade-in-up 500ms ease-out both" }}
        >
          See your price everywhere
        </h1>
        <p
          className="text-text-secondary text-[15px] max-w-lg mx-auto leading-relaxed"
          style={{ animation: "fade-in-up 500ms ease-out 80ms both" }}
        >
          Enter your product price. Get tax-correct pricing for 40+ countries in
          seconds.
        </p>
      </header>

      {/* Price Input */}
      <section
        className="px-4 pb-10"
        style={{ animation: "fade-in-up 500ms ease-out 160ms both" }}
      >
        <PriceCalculatorInput
          onCalculate={handleCalculate}
          isLoading={isLoading}
        />
      </section>

      {/* Error State */}
      {error && (
        <div
          className="max-w-4xl mx-auto px-4 pb-6"
          style={{ animation: "slide-down 200ms ease-out" }}
        >
          <div className="bg-error/5 border border-error/20 rounded-lg p-4 text-center">
            <p className="text-error font-medium mb-2">{error}</p>
            <button
              onClick={() => setError(null)}
              className="text-sm text-error underline cursor-pointer hover:text-error/80 transition-colors duration-fast"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* Pricing Table */}
      {(rows.length > 0 || isLoading) && (
        <section
          className="max-w-6xl mx-auto w-full px-4 pb-10"
          style={{ animation: "fade-in-up 400ms ease-out both" }}
        >
          <PricingTable rows={rows} tiers={tiers} isLoading={isLoading} />
        </section>
      )}

      {/* CTA Card */}
      {rows.length > 0 && (
        <section className="max-w-4xl mx-auto w-full px-4 pb-16">
          <div
            className="bg-surface border border-border rounded-lg p-6 border-l-4 border-l-primary transition-shadow duration-normal hover:shadow-[0_1px_3px_rgba(0,0,0,0.08)]"
            style={{ animation: "fade-in-up 400ms ease-out 100ms both" }}
          >
            <h2 className="font-heading font-semibold text-lg text-text-primary mb-2">
              Put this on your website
            </h2>
            <p className="text-text-secondary text-[15px] mb-4">
              Embed a widget that shows the right price to every visitor —
              automatically localized with correct tax.
            </p>
            <Link
              href="/dashboard"
              className="inline-flex items-center h-10 px-4 bg-primary text-white rounded-md font-medium text-[15px] hover:bg-[#1d4ed8] active:scale-[0.97] transition-all duration-fast"
            >
              Get Started Free →
            </Link>
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="mt-auto border-t border-border py-8 px-4">
        <div className="max-w-4xl mx-auto flex flex-wrap items-center justify-center gap-6 text-sm text-text-secondary">
          <Link href="/validate" className="hover:text-text-primary transition-colors duration-fast">
            VAT Validator
          </Link>
          <Link href="/pricing" className="hover:text-text-primary transition-colors duration-fast">
            Pricing
          </Link>
          <span>© {new Date().getFullYear()} PriceMap</span>
        </div>
      </footer>
    </div>
  );
}
