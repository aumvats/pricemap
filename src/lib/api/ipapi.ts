export async function detectCountryFromIP(
  ip: string
): Promise<string | null> {
  try {
    const res = await fetch(`https://ipapi.co/${ip}/json/`, {
      cache: "no-store",
    });

    if (!res.ok) return null;

    const data = await res.json();
    return data.country_code || null;
  } catch {
    return null;
  }
}
