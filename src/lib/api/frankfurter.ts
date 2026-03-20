export async function fetchRates(
  base: string = "USD"
): Promise<{ rates: Record<string, number>; date: string }> {
  const res = await fetch(
    `https://api.frankfurter.app/latest?from=${encodeURIComponent(base)}`,
    { next: { revalidate: 3600 } }
  );

  if (!res.ok) {
    throw new Error(`Frankfurter API error: ${res.status}`);
  }

  const data = await res.json();
  return { rates: data.rates, date: data.date };
}
