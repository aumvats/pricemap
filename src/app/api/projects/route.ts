import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase";

export async function GET() {
  try {
    const supabase = await createServerSupabaseClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { data, error } = await supabase
      .from("pricemap_projects")
      .select("*")
      .eq("user_id", user.id)
      .order("updated_at", { ascending: false });

    if (error) throw error;

    return NextResponse.json(data || []);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch projects" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Check free tier limit (1 project)
    const { data: profile } = await supabase
      .from("pricemap_profiles")
      .select("plan")
      .eq("id", user.id)
      .single();

    const plan = profile?.plan || "free";

    const { count } = await supabase
      .from("pricemap_projects")
      .select("*", { count: "exact", head: true })
      .eq("user_id", user.id);

    const maxProjects = plan === "pro" ? 3 : 1;
    if ((count || 0) >= maxProjects) {
      return NextResponse.json(
        { error: `Your ${plan} plan allows up to ${maxProjects} project(s). Upgrade to create more.` },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { data, error } = await supabase
      .from("pricemap_projects")
      .insert({
        user_id: user.id,
        name: body.name || "My Product",
        base_currency: body.base_currency || "USD",
        tiers: body.tiers || [{ name: "Default", price: body.price || 49 }],
        overrides: {},
        settings: { roundingRule: "none", excludedCountries: [] },
        status: "draft",
      })
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json(data, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to create project" },
      { status: 500 }
    );
  }
}
