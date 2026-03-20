export interface Tier {
  name: string;
  price: number;
}

// Closed union ensures CountryData.region values are compile-time checked
export type Region = "Europe" | "Asia-Pacific" | "Americas" | "Other";

export interface CountryData {
  name: string;
  cca2: string;
  flag: string;
  currencyCode: string;
  currencySymbol: string;
  region: Region;
}

export interface PricingRow {
  country: CountryData;
  localPrices: number[];
  vatRate: number;
  totalsWithTax: number[];
  exchangeRate: number;
  overrides: Record<number, number>;
}

export interface ProjectSettings {
  roundingRule: "none" | ".99" | ".00" | ".95";
  excludedCountries: string[];
}

export interface Project {
  id: string;
  user_id: string;
  name: string;
  base_currency: string;
  tiers: Tier[];
  overrides: Record<string, Record<number, number>>;
  settings: ProjectSettings;
  widget_theme: "light" | "dark";
  status: "draft" | "active";
  created_at: string;
  updated_at: string;
}

export interface VATValidationResult {
  valid: boolean;
  countryCode: string;
  vatNumber: string;
  name?: string;
  address?: string;
  error?: string;
}

export interface PricingData {
  rates: Record<string, number>;
  vatRates: Record<string, number>;
  countries: CountryData[];
  lastUpdated: string;
}

export interface Profile {
  id: string;
  email: string;
  plan: "free" | "pro";
  vat_count_today: number;
  vat_count_reset: string;
  created_at: string;
}
