import { VATValidatorForm } from "@/components/features/VATValidatorForm";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "EU VAT Number Validator — PriceMap",
  description:
    "Validate EU VAT numbers instantly. Check company name, address, and validity status for free.",
};

export default function ValidatePage() {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="pt-16 pb-10 px-4">
        <div className="max-w-2xl mx-auto">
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
            EU VAT Number Validator
          </h1>
          <p
            className="text-text-secondary text-[15px] leading-relaxed"
            style={{ animation: "fade-in-up 500ms ease-out 80ms both" }}
          >
            Validate any EU VAT number instantly. Get company name, address, and
            validity status — for free.
          </p>
        </div>
      </header>

      <main className="flex-1 px-4 pb-12">
        <div className="max-w-2xl mx-auto">
          <VATValidatorForm />

          {/* Upsell */}
          <div className="mt-12 pt-8 border-t border-border text-center">
            <p className="text-sm text-text-secondary">
              Need VAT validation in your app?{" "}
              <Link
                href="/pricing"
                className="text-primary hover:underline font-medium"
              >
                Check out PriceMap Pro →
              </Link>
            </p>
          </div>
        </div>
      </main>

      <footer className="border-t border-border py-6 px-4">
        <div className="max-w-4xl mx-auto flex flex-wrap items-center justify-center gap-6 text-sm text-text-secondary">
          <Link href="/" className="hover:text-text-primary transition-colors">
            Home
          </Link>
          <Link
            href="/pricing"
            className="hover:text-text-primary transition-colors"
          >
            Pricing
          </Link>
          <span>© {new Date().getFullYear()} PriceMap</span>
        </div>
      </footer>
    </div>
  );
}
