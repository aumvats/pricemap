"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

const CURRENCIES = [
  { code: "USD", symbol: "$" },
  { code: "EUR", symbol: "€" },
  { code: "GBP", symbol: "£" },
  { code: "JPY", symbol: "¥" },
  { code: "CHF", symbol: "CHF" },
  { code: "CAD", symbol: "C$" },
  { code: "AUD", symbol: "A$" },
];

interface PriceCalculatorInputProps {
  onCalculate: (price: number, currency: string) => void;
  isLoading?: boolean;
}

export function PriceCalculatorInput({
  onCalculate,
  isLoading,
}: PriceCalculatorInputProps) {
  const [price, setPrice] = useState("");
  const [currency, setCurrency] = useState("USD");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numPrice = parseFloat(price);
    if (!isNaN(numPrice) && numPrice > 0) {
      onCalculate(numPrice, currency);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex items-center gap-0 max-w-[480px] w-full mx-auto"
    >
      <select
        value={currency}
        onChange={(e) => setCurrency(e.target.value)}
        aria-label="Base currency"
        className="h-12 px-3 bg-surface border border-border border-r-0 rounded-l-md font-body text-[15px] text-text-primary transition-all duration-fast focus:outline-none focus:border-primary focus:ring-[3px] focus:ring-primary/12 focus:z-10 focus:relative cursor-pointer"
      >
        {CURRENCIES.map((c) => (
          <option key={c.code} value={c.code}>
            {c.symbol} {c.code}
          </option>
        ))}
      </select>
      <Input
        type="number"
        placeholder="Enter your price"
        value={price}
        onChange={(e) => setPrice(e.target.value)}
        className="h-12 rounded-none border-r-0 text-lg font-mono flex-1"
        min="0"
        step="0.01"
        required
      />
      <Button
        type="submit"
        variant="primary"
        disabled={isLoading || !price}
        className="h-12 rounded-l-none px-6 text-base"
      >
        {isLoading ? "..." : "Calculate"}
      </Button>
    </form>
  );
}
