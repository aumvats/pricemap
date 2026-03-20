"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import type { VATValidationResult } from "@/types";

const COUNTRY_PREFIXES = [
  "AT","BE","BG","CY","CZ","DE","DK","EE","EL","ES","FI","FR",
  "HR","HU","IE","IT","LT","LU","LV","MT","NL","PL","PT","RO",
  "SE","SI","SK","XI",
];

export function VATValidatorForm() {
  const [prefix, setPrefix] = useState("DE");
  const [number, setNumber] = useState("");
  const [result, setResult] = useState<VATValidationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const handlePrefixInput = (value: string) => {
    const upper = value.toUpperCase();
    if (upper.length >= 2) {
      const possiblePrefix = upper.substring(0, 2);
      if (COUNTRY_PREFIXES.includes(possiblePrefix)) {
        setPrefix(possiblePrefix);
        setNumber(upper.substring(2));
        return;
      }
    }
    setNumber(value);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!number.trim()) return;

    setLoading(true);
    setResult(null);

    try {
      const vatNumber = `${prefix}${number.trim()}`;
      const res = await fetch(
        `/api/validate?vat_number=${encodeURIComponent(vatNumber)}`
      );
      const data = await res.json();
      if (!res.ok) {
        setResult({
          valid: false,
          countryCode: prefix,
          vatNumber,
          error: data.error || "Validation failed",
        });
        return;
      }
      setResult(data);
    } catch {
      setResult({
        valid: false,
        countryCode: prefix,
        vatNumber: `${prefix}${number}`,
        error:
          "Validation service temporarily unavailable. Please try again in a few minutes.",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!result) return;
    const text = `VAT: ${result.vatNumber} | Status: ${result.valid ? "Valid" : "Invalid"}${result.name ? ` | Company: ${result.name}` : ""}${result.address ? ` | Address: ${result.address}` : ""}`;
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="flex items-center gap-2 max-w-lg">
        <select
          value={prefix}
          onChange={(e) => setPrefix(e.target.value)}
          aria-label="Country prefix"
          className="h-10 px-2 bg-surface border border-border rounded-md font-mono text-sm text-text-primary transition-all duration-fast focus:outline-none focus:border-primary focus:ring-[3px] focus:ring-primary/12 cursor-pointer"
        >
          {COUNTRY_PREFIXES.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
        <Input
          placeholder="123456789"
          value={number}
          onChange={(e) => handlePrefixInput(e.target.value)}
          className="flex-1 font-mono"
        />
        <Button type="submit" disabled={loading || !number.trim()}>
          {loading ? "Checking..." : "Validate"}
        </Button>
      </form>

      {result && (
        <Card
          className={`p-5 border-l-4 ${
            result.error
              ? "border-l-warning"
              : result.valid
                ? "border-l-success"
                : "border-l-error"
          }`}
          style={{ animation: "slide-down 200ms ease-out" }}
        >
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span
                  className={`text-lg ${
                    result.error
                      ? "text-warning"
                      : result.valid
                        ? "text-success"
                        : "text-error"
                  }`}
                >
                  {result.error ? "⚠" : result.valid ? "✓" : "✕"}
                </span>
                <span className="font-heading font-semibold text-text-primary">
                  {result.error
                    ? "Service Unavailable"
                    : result.valid
                      ? "Valid VAT Number"
                      : "Invalid VAT Number"}
                </span>
              </div>
              {result.valid && result.name && (
                <p className="text-text-primary font-medium">{result.name}</p>
              )}
              {result.valid && result.address && (
                <p className="text-text-secondary text-sm mt-1">
                  {result.address}
                </p>
              )}
              {result.error && (
                <p className="text-text-secondary text-sm mt-1">
                  {result.error}
                </p>
              )}
              {!result.valid && !result.error && (
                <p className="text-text-secondary text-sm mt-1">
                  Expected format for {result.countryCode}: {result.countryCode}{" "}
                  followed by 8-12 digits.
                </p>
              )}
            </div>
            {result.valid && (
              <Button variant="secondary" onClick={handleCopy} className="text-sm">
                {copied ? "Copied!" : "Copy"}
              </Button>
            )}
            {result.error && (
              <Button
                variant="secondary"
                onClick={handleSubmit as unknown as () => void}
                className="text-sm"
              >
                Retry
              </Button>
            )}
          </div>
        </Card>
      )}
    </div>
  );
}
