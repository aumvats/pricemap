import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase";
import { fetchRates } from "@/lib/api/frankfurter";
import { fetchVATRates } from "@/lib/api/vatcomply";
import { fetchCountries } from "@/lib/api/restcountries";
import { FALLBACK_COUNTRIES, STATIC_VAT_RATES } from "@/lib/countries-data";
import { computePricingTable } from "@/lib/pricing";
import { generateWidgetJS } from "@/lib/widget-gen";
import type { Project, ProjectSettings, Tier } from "@/types";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const supabase = await createServerSupabaseClient();

    const { data: project, error } = await supabase
      .from("pricemap_projects")
      .select("*")
      .eq("id", id)
      .single();

    if (error || !project) {
      return new NextResponse("// Widget not found", {
        status: 404,
        headers: { "Content-Type": "application/javascript" },
      });
    }

    // Check user plan — free users don't get widget
    const { data: profile } = await supabase
      .from("pricemap_profiles")
      .select("plan")
      .eq("id", project.user_id)
      .single();

    if (!profile || profile.plan === "free") {
      return new NextResponse("// Widget requires Pro plan", {
        status: 403,
        headers: { "Content-Type": "application/javascript" },
      });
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

    const js = generateWidgetJS(p, rows);

    return new NextResponse(js, {
      headers: {
        "Content-Type": "application/javascript",
        "Cache-Control": "public, max-age=3600, stale-while-revalidate=7200",
      },
    });
  } catch (error) {
    return new NextResponse("// Widget temporarily unavailable", {
      status: 500,
      headers: { "Content-Type": "application/javascript" },
    });
  }
}
