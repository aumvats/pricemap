import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase";
import { fetchRates } from "@/lib/api/frankfurter";
import { fetchVATRates } from "@/lib/api/vatcomply";
import { fetchCountries } from "@/lib/api/restcountries";
import { FALLBACK_COUNTRIES, STATIC_VAT_RATES } from "@/lib/countries-data";
import { computePricingTable } from "@/lib/pricing";
import type { Project, ProjectSettings, Tier } from "@/types";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const format = request.nextUrl.searchParams.get("format") || "json";

    const supabase = await createServerSupabaseClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Check plan — free users cannot export
    const { data: profile } = await supabase
      .from("pricemap_profiles")
      .select("plan")
      .eq("id", user.id)
      .single();

    if (!profile || profile.plan === "free") {
      return NextResponse.json(
        { error: "Export requires a Pro plan. Upgrade to export your pricing data." },
        { status: 403 }
      );
    }

    const { data: project, error } = await supabase
      .from("pricemap_projects")
      .select("*")
      .eq("id", id)
      .eq("user_id", user.id)
      .single();

    if (error || !project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    const p = project as Project;
    const [ratesRes, vatRes, countriesRes] = await Promise.allSettled([
      fetchRates(p.base_currency),
      fetchVATRates(),
      fetchCountries(),
    ]);

    const rates = ratesRes.status === "fulfilled" ? ratesRes.value.rates : {};
    let vatRates = vatRes.status === "fulfilled" ? vatRes.value : {};
    vatRates = { ...STATIC_VAT_RATES, ...vatRates };
    const countries =
      countriesRes.status === "fulfilled" ? countriesRes.value : FALLBACK_COUNTRIES;

    const tiers = (p.tiers as Tier[]) || [];
    const overrides = (p.overrides as Record<string, Record<number, number>>) || {};
    const settings = (p.settings as ProjectSettings) || {
      roundingRule: "none",
      excludedCountries: [],
    };

    const rows = computePricingTable(
      tiers[0]?.price || 0,
      p.base_currency,
      rates,
      vatRates,
      countries,
      overrides,
      settings,
      tiers
    );

    if (format === "csv") {
      const tierHeaders = tiers.map((t) => `"${t.name} Local","${t.name} w/ Tax"`).join(",");
      let csv = `Country,Code,Currency,VAT %,${tierHeaders}\n`;
      for (const row of rows) {
        const tierValues = tiers
          .map((_, i) => `${row.localPrices[i]?.toFixed(2) || ""},${row.totalsWithTax[i]?.toFixed(2) || ""}`)
          .join(",");
        csv += `"${row.country.name}",${row.country.cca2},${row.country.currencyCode},${(row.vatRate * 100).toFixed(1)}%,${tierValues}\n`;
      }

      return new NextResponse(csv, {
        headers: {
          "Content-Type": "text/csv",
          "Content-Disposition": `attachment; filename="${p.name}-pricing.csv"`,
        },
      });
    }

    const jsonData = rows.map((row) => ({
      country: row.country.name,
      code: row.country.cca2,
      currency: row.country.currencyCode,
      vatRate: row.vatRate,
      tiers: tiers.map((t, i) => ({
        name: t.name,
        localPrice: row.localPrices[i],
        totalWithTax: row.totalsWithTax[i],
      })),
    }));

    return NextResponse.json(jsonData, {
      headers: {
        "Content-Disposition": `attachment; filename="${p.name}-pricing.json"`,
      },
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to export" },
      { status: 500 }
    );
  }
}
