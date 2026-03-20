import type { CountryData, PricingRow, ProjectSettings, Tier } from "@/types";
import { STATIC_VAT_RATES } from "./countries-data";

export function computePricingTable(
  basePrice: number,
  baseCurrency: string,
  rates: Record<string, number>,
  vatRates: Record<string, number>,
  countries: CountryData[],
  overrides: Record<string, Record<number, number>>,
  settings: ProjectSettings,
  tiers: Tier[]
): PricingRow[] {
  const activeTiers = tiers.length > 0 ? tiers : [{ name: "Default", price: basePrice }];

  const rows: PricingRow[] = countries
    .filter((c) => !settings.excludedCountries.includes(c.cca2))
    .map((country) => {
      const currencyCode = country.currencyCode;
      // Get exchange rate: if same currency as base, rate = 1
      let exchangeRate = 1;
      if (currencyCode !== baseCurrency) {
        exchangeRate = rates[currencyCode] ?? 0;
      }

      // Get VAT rate: check VATComply rates first, then static fallback
      const vatRate =
        vatRates[country.cca2] ?? STATIC_VAT_RATES[country.cca2] ?? 0;

      const countryOverrides = overrides[country.cca2] || {};

      const localPrices = activeTiers.map((tier, tierIdx) => {
        if (countryOverrides[tierIdx] !== undefined) {
          return countryOverrides[tierIdx];
        }
        if (exchangeRate === 0) return 0;
        const converted = tier.price * exchangeRate;
        return applyRounding(converted, settings.roundingRule);
      });

      const totalsWithTax = localPrices.map((price, tierIdx) => {
        if (countryOverrides[tierIdx] !== undefined) {
          return countryOverrides[tierIdx] * (1 + vatRate);
        }
        return price * (1 + vatRate);
      });

      return {
        country,
        localPrices,
        vatRate,
        totalsWithTax,
        exchangeRate,
        overrides: countryOverrides,
      };
    })
    .filter((row) => row.exchangeRate > 0);

  // Sort by region order: Europe → Asia-Pacific → Americas → Other
  const regionOrder: Record<string, number> = {
    Europe: 0,
    "Asia-Pacific": 1,
    Americas: 2,
    Other: 3,
  };

  rows.sort((a, b) => {
    const regionDiff =
      (regionOrder[a.country.region] ?? 4) -
      (regionOrder[b.country.region] ?? 4);
    if (regionDiff !== 0) return regionDiff;
    return a.country.name.localeCompare(b.country.name);
  });

  return rows;
}

export function applyRounding(
  value: number,
  rule: string
): number {
  switch (rule) {
    case ".99":
      return Math.floor(value) + 0.99;
    case ".00":
      return Math.round(value);
    case ".95":
      return Math.floor(value) + 0.95;
    default:
      // Round to 2 decimal places to avoid floating point display issues
      return Math.round(value * 100) / 100;
  }
}

export function formatPrice(
  amount: number,
  currencyCode: string
): string {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currencyCode,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${currencyCode} ${amount.toFixed(2)}`;
  }
}
