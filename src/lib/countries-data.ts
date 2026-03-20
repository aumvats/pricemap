import type { CountryData } from "@/types";

// Hardcoded list of 47 target countries with currency and region info.
// Used as fallback when REST Countries API is unreachable, and as the
// canonical country list for the excluded-countries settings UI.

export const FALLBACK_COUNTRIES: CountryData[] = [
  // Europe
  { name: "Germany", cca2: "DE", flag: "", currencyCode: "EUR", currencySymbol: "€", region: "Europe" },
  { name: "France", cca2: "FR", flag: "", currencyCode: "EUR", currencySymbol: "€", region: "Europe" },
  { name: "Italy", cca2: "IT", flag: "", currencyCode: "EUR", currencySymbol: "€", region: "Europe" },
  { name: "Spain", cca2: "ES", flag: "", currencyCode: "EUR", currencySymbol: "€", region: "Europe" },
  { name: "Netherlands", cca2: "NL", flag: "", currencyCode: "EUR", currencySymbol: "€", region: "Europe" },
  { name: "Belgium", cca2: "BE", flag: "", currencyCode: "EUR", currencySymbol: "€", region: "Europe" },
  { name: "Austria", cca2: "AT", flag: "", currencyCode: "EUR", currencySymbol: "€", region: "Europe" },
  { name: "Portugal", cca2: "PT", flag: "", currencyCode: "EUR", currencySymbol: "€", region: "Europe" },
  { name: "Ireland", cca2: "IE", flag: "", currencyCode: "EUR", currencySymbol: "€", region: "Europe" },
  { name: "Finland", cca2: "FI", flag: "", currencyCode: "EUR", currencySymbol: "€", region: "Europe" },
  { name: "Greece", cca2: "GR", flag: "", currencyCode: "EUR", currencySymbol: "€", region: "Europe" },
  { name: "Luxembourg", cca2: "LU", flag: "", currencyCode: "EUR", currencySymbol: "€", region: "Europe" },
  { name: "Estonia", cca2: "EE", flag: "", currencyCode: "EUR", currencySymbol: "€", region: "Europe" },
  { name: "Latvia", cca2: "LV", flag: "", currencyCode: "EUR", currencySymbol: "€", region: "Europe" },
  { name: "Lithuania", cca2: "LT", flag: "", currencyCode: "EUR", currencySymbol: "€", region: "Europe" },
  { name: "Slovakia", cca2: "SK", flag: "", currencyCode: "EUR", currencySymbol: "€", region: "Europe" },
  { name: "Slovenia", cca2: "SI", flag: "", currencyCode: "EUR", currencySymbol: "€", region: "Europe" },
  { name: "Cyprus", cca2: "CY", flag: "", currencyCode: "EUR", currencySymbol: "€", region: "Europe" },
  { name: "Malta", cca2: "MT", flag: "", currencyCode: "EUR", currencySymbol: "€", region: "Europe" },
  { name: "Croatia", cca2: "HR", flag: "", currencyCode: "EUR", currencySymbol: "€", region: "Europe" },
  { name: "United Kingdom", cca2: "GB", flag: "", currencyCode: "GBP", currencySymbol: "£", region: "Europe" },
  { name: "Sweden", cca2: "SE", flag: "", currencyCode: "SEK", currencySymbol: "kr", region: "Europe" },
  { name: "Denmark", cca2: "DK", flag: "", currencyCode: "DKK", currencySymbol: "kr", region: "Europe" },
  { name: "Poland", cca2: "PL", flag: "", currencyCode: "PLN", currencySymbol: "zł", region: "Europe" },
  { name: "Czech Republic", cca2: "CZ", flag: "", currencyCode: "CZK", currencySymbol: "Kč", region: "Europe" },
  { name: "Hungary", cca2: "HU", flag: "", currencyCode: "HUF", currencySymbol: "Ft", region: "Europe" },
  { name: "Romania", cca2: "RO", flag: "", currencyCode: "RON", currencySymbol: "lei", region: "Europe" },
  { name: "Bulgaria", cca2: "BG", flag: "", currencyCode: "BGN", currencySymbol: "лв", region: "Europe" },
  { name: "Switzerland", cca2: "CH", flag: "", currencyCode: "CHF", currencySymbol: "CHF", region: "Europe" },
  { name: "Norway", cca2: "NO", flag: "", currencyCode: "NOK", currencySymbol: "kr", region: "Europe" },
  // Asia-Pacific
  { name: "Japan", cca2: "JP", flag: "", currencyCode: "JPY", currencySymbol: "¥", region: "Asia-Pacific" },
  { name: "Australia", cca2: "AU", flag: "", currencyCode: "AUD", currencySymbol: "A$", region: "Asia-Pacific" },
  { name: "New Zealand", cca2: "NZ", flag: "", currencyCode: "NZD", currencySymbol: "NZ$", region: "Asia-Pacific" },
  { name: "Singapore", cca2: "SG", flag: "", currencyCode: "SGD", currencySymbol: "S$", region: "Asia-Pacific" },
  { name: "South Korea", cca2: "KR", flag: "", currencyCode: "KRW", currencySymbol: "₩", region: "Asia-Pacific" },
  { name: "India", cca2: "IN", flag: "", currencyCode: "INR", currencySymbol: "₹", region: "Asia-Pacific" },
  { name: "China", cca2: "CN", flag: "", currencyCode: "CNY", currencySymbol: "¥", region: "Asia-Pacific" },
  { name: "Hong Kong", cca2: "HK", flag: "", currencyCode: "HKD", currencySymbol: "HK$", region: "Asia-Pacific" },
  { name: "Thailand", cca2: "TH", flag: "", currencyCode: "THB", currencySymbol: "฿", region: "Asia-Pacific" },
  { name: "Philippines", cca2: "PH", flag: "", currencyCode: "PHP", currencySymbol: "₱", region: "Asia-Pacific" },
  // Americas
  { name: "United States", cca2: "US", flag: "", currencyCode: "USD", currencySymbol: "$", region: "Americas" },
  { name: "Canada", cca2: "CA", flag: "", currencyCode: "CAD", currencySymbol: "C$", region: "Americas" },
  { name: "Mexico", cca2: "MX", flag: "", currencyCode: "MXN", currencySymbol: "MX$", region: "Americas" },
  { name: "Brazil", cca2: "BR", flag: "", currencyCode: "BRL", currencySymbol: "R$", region: "Americas" },
  // Other
  { name: "South Africa", cca2: "ZA", flag: "", currencyCode: "ZAR", currencySymbol: "R", region: "Other" },
  { name: "Israel", cca2: "IL", flag: "", currencyCode: "ILS", currencySymbol: "₪", region: "Other" },
  { name: "Turkey", cca2: "TR", flag: "", currencyCode: "TRY", currencySymbol: "₺", region: "Other" },
];

// Non-EU VAT/GST rates not covered by VATComply
export const STATIC_VAT_RATES: Record<string, number> = {
  JP: 0.10,  // Japan Consumption Tax
  AU: 0.10,  // Australia GST
  NZ: 0.15,  // New Zealand GST
  SG: 0.09,  // Singapore GST
  KR: 0.10,  // South Korea VAT
  IN: 0.18,  // India GST
  CN: 0.13,  // China VAT
  GB: 0.20,  // UK VAT
  CH: 0.081, // Switzerland VAT
  NO: 0.25,  // Norway VAT
  TH: 0.07,  // Thailand VAT
  PH: 0.12,  // Philippines VAT
  MX: 0.16,  // Mexico IVA
  BR: 0.17,  // Brazil ICMS (simplified)
  ZA: 0.15,  // South Africa VAT
  IL: 0.17,  // Israel VAT
  TR: 0.20,  // Turkey VAT
  CA: 0.05,  // Canada GST
  US: 0.00,  // No federal VAT
  HK: 0.00,  // Hong Kong - no VAT
};
