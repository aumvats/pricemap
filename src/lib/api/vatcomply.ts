import type { VATValidationResult } from "@/types";

export async function fetchVATRates(): Promise<Record<string, number>> {
  const res = await fetch("https://api.vatcomply.com/rates", {
    next: { revalidate: 86400 },
  });

  if (!res.ok) {
    throw new Error(`VATComply API error: ${res.status}`);
  }

  const data = await res.json();
  const rates: Record<string, number> = {};

  for (const [code, info] of Object.entries(data.rates)) {
    const rateInfo = info as { standard_rate?: number };
    if (rateInfo.standard_rate !== undefined) {
      rates[code] = rateInfo.standard_rate / 100;
    }
  }

  return rates;
}

export async function validateVATNumber(
  vatNumber: string
): Promise<VATValidationResult> {
  const res = await fetch(
    `https://api.vatcomply.com/vat?vat_number=${encodeURIComponent(vatNumber)}`,
    { cache: "no-store" }
  );

  if (!res.ok) {
    return {
      valid: false,
      countryCode: vatNumber.substring(0, 2),
      vatNumber,
      error: "Validation service temporarily unavailable",
    };
  }

  const data = await res.json();
  return {
    valid: data.valid,
    countryCode: data.country_code || vatNumber.substring(0, 2),
    vatNumber: data.vat_number || vatNumber,
    name: data.name || undefined,
    address: data.address || undefined,
  };
}
