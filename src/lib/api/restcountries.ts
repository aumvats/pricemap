import type { CountryData, Region } from "@/types";

interface RestCountryResponse {
  name: { common: string };
  cca2: string;
  flags: { svg: string };
  currencies?: Record<string, { name: string; symbol: string }>;
  region: string;
}

export async function fetchCountries(): Promise<CountryData[]> {
  const res = await fetch(
    "https://restcountries.com/v3.1/all?fields=name,cca2,flags,currencies,region",
    { next: { revalidate: 604800 } }
  );

  if (!res.ok) {
    throw new Error(`REST Countries API error: ${res.status}`);
  }

  const data: RestCountryResponse[] = await res.json();

  return data
    .filter((c) => c.currencies && Object.keys(c.currencies).length > 0)
    .map((c) => {
      const currencyKey = Object.keys(c.currencies!)[0];
      const currency = c.currencies![currencyKey];
      return {
        name: c.name.common,
        cca2: c.cca2,
        flag: c.flags.svg,
        currencyCode: currencyKey,
        currencySymbol: currency.symbol || currencyKey,
        region: mapRegion(c.region),
      };
    });
}

function mapRegion(region: string): Region {
  switch (region) {
    case "Europe":
      return "Europe";
    case "Asia":
    case "Oceania":
      return "Asia-Pacific";
    case "Americas":
      return "Americas";
    default:
      return "Other";
  }
}
