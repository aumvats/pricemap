import { NextRequest, NextResponse } from "next/server";
import { fetchRates } from "@/lib/api/frankfurter";
import { fetchVATRates } from "@/lib/api/vatcomply";
import { fetchCountries } from "@/lib/api/restcountries";
import { FALLBACK_COUNTRIES, STATIC_VAT_RATES } from "@/lib/countries-data";
import type { CountryData, PricingData } from "@/types";

export async function GET(request: NextRequest) {
  const base = request.nextUrl.searchParams.get("base") || "USD";

  try {
    const [ratesResult, vatResult, countriesResult] = await Promise.allSettled([
      fetchRates(base),
      fetchVATRates(),
      fetchCountries(),
    ]);

    const rates =
      ratesResult.status === "fulfilled" ? ratesResult.value.rates : {};
    const ratesDate =
      ratesResult.status === "fulfilled" ? ratesResult.value.date : "";

    let vatRates =
      vatResult.status === "fulfilled" ? vatResult.value : {};
    // Merge static VAT rates for non-EU countries
    vatRates = { ...STATIC_VAT_RATES, ...vatRates };

    let countries: CountryData[] =
      countriesResult.status === "fulfilled"
        ? countriesResult.value
        : FALLBACK_COUNTRIES;

    // Filter to only countries whose currency is in the rates
    // Always include the base currency country
    countries = countries.filter(
      (c) => c.currencyCode === base || rates[c.currencyCode] !== undefined
    );

    const data: PricingData = {
      rates,
      vatRates,
      countries,
      lastUpdated: ratesDate || new Date().toISOString(),
    };

    return NextResponse.json(data, {
      headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=7200" },
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch pricing data" },
      { status: 500 }
    );
  }
}
