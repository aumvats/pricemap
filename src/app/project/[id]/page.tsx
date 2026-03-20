"use client";

import { useState, useEffect, useCallback } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { PricingTable } from "@/components/features/PricingTable";
import { WidgetPreview } from "@/components/features/WidgetPreview";
import { EmbedCode } from "@/components/features/EmbedCode";
import { RoundingSettings } from "@/components/features/RoundingSettings";
import { TierEditor } from "@/components/features/TierEditor";
import { showToast } from "@/components/ui/Toast";
import { computePricingTable } from "@/lib/pricing";
import type {
  PricingData,
  PricingRow,
  Project,
  ProjectSettings,
  Tier,
} from "@/types";

type Tab = "pricing" | "widget" | "settings";

export default function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [project, setProject] = useState<Project | null>(null);
  const [rows, setRows] = useState<PricingRow[]>([]);
  const [pricingData, setPricingData] = useState<PricingData | null>(null);
  const [tab, setTab] = useState<Tab>("pricing");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const recompute = useCallback(
    (p: Project, data: PricingData) => {
      const tiers = (p.tiers || []) as Tier[];
      const overrides = (p.overrides || {}) as Record<
        string,
        Record<number, number>
      >;
      const settings = (p.settings || {
        roundingRule: "none",
        excludedCountries: [],
      }) as ProjectSettings;

      const computed = computePricingTable(
        tiers[0]?.price || 0,
        p.base_currency,
        data.rates,
        data.vatRates,
        data.countries,
        overrides,
        settings,
        tiers
      );
      setRows(computed);
    },
    []
  );

  useEffect(() => {
    async function load() {
      try {
        const [projectRes, pricesRes] = await Promise.all([
          fetch(`/api/projects/${id}`),
          fetch(`/api/prices?base=USD`),
        ]);

        if (!projectRes.ok) throw new Error("Project not found");
        const proj: Project = await projectRes.json();
        setProject(proj);

        // Re-fetch prices with the correct currency
        const correctPricesRes = await fetch(
          `/api/prices?base=${proj.base_currency}`
        );
        const data: PricingData = correctPricesRes.ok
          ? await correctPricesRes.json()
          : await pricesRes.json();

        setPricingData(data);
        recompute(proj, data);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to load project"
        );
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id, recompute]);

  const handleSave = async (updates: Partial<Project>) => {
    if (!project) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/projects/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });

      if (!res.ok) {
        const data = await res.json();
        showToast(data.error || "Failed to save", "error");
        return;
      }

      const updated: Project = await res.json();
      setProject(updated);
      if (pricingData) recompute(updated, pricingData);
      showToast("Saved!", "success");
    } catch {
      showToast("Failed to save", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleOverride = (
    countryCode: string,
    tierIdx: number,
    value: number | null
  ) => {
    if (!project) return;
    const overrides = {
      ...((project.overrides || {}) as Record<string, Record<number, number>>),
    };

    if (value === null) {
      if (overrides[countryCode]) {
        delete overrides[countryCode][tierIdx];
        if (Object.keys(overrides[countryCode]).length === 0) {
          delete overrides[countryCode];
        }
      }
    } else {
      if (!overrides[countryCode]) overrides[countryCode] = {};
      overrides[countryCode][tierIdx] = value;
    }

    handleSave({ overrides });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div
          className="text-text-secondary"
          style={{ animation: "pulse-skeleton 2s ease-in-out infinite" }}
        >
          Loading project...
        </div>
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <p className="text-error font-medium">{error || "Project not found"}</p>
        <Link href="/dashboard">
          <Button variant="secondary">Back to Dashboard</Button>
        </Link>
      </div>
    );
  }

  const tiers = (project.tiers || []) as Tier[];
  const settings = (project.settings || {
    roundingRule: "none",
    excludedCountries: [],
  }) as ProjectSettings;

  const tabs: { key: Tab; label: string }[] = [
    { key: "pricing", label: "Pricing Table" },
    { key: "widget", label: "Widget" },
    { key: "settings", label: "Settings" },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top bar */}
      <nav className="border-b border-border px-4 py-3">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link
              href="/dashboard"
              className="text-sm text-text-secondary hover:text-text-primary transition-colors"
            >
              ← Dashboard
            </Link>
            <h1 className="font-heading font-semibold text-text-primary">
              {project.name}
            </h1>
            <Badge variant={project.status === "active" ? "success" : "warning"}>
              {project.status}
            </Badge>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-text-secondary">
              {project.base_currency}
            </span>
            <Button
              variant="primary"
              onClick={() =>
                handleSave({ status: project.status === "active" ? "draft" : "active" })
              }
              disabled={saving}
            >
              {saving
                ? "Saving..."
                : project.status === "active"
                  ? "Set Draft"
                  : "Activate"}
            </Button>
          </div>
        </div>
      </nav>

      {/* Tab bar */}
      <div className="border-b border-border px-4">
        <div className="max-w-6xl mx-auto flex gap-6">
          {tabs.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`py-3 text-sm font-medium border-b-2 transition-all duration-fast cursor-pointer focus-visible:outline-none ${
                tab === t.key
                  ? "border-primary text-primary"
                  : "border-transparent text-text-secondary hover:text-text-primary"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab content */}
      <main className="flex-1 px-4 py-8">
        <div className="max-w-6xl mx-auto" style={{ animation: "fade-in 200ms ease-out" }}>
          {tab === "pricing" && (
            <div className="space-y-6">
              <Card className="p-4">
                <TierEditor
                  tiers={tiers}
                  onChange={(newTiers) => handleSave({ tiers: newTiers })}
                />
              </Card>
              <PricingTable
                rows={rows}
                tiers={tiers}
                editable
                onOverride={handleOverride}
              />
            </div>
          )}

          {tab === "widget" && (
            <div className="grid lg:grid-cols-2 gap-6">
              <WidgetPreview
                projectId={id}
                theme={project.widget_theme || "light"}
              />
              <div className="space-y-6">
                <div>
                  <h3 className="font-heading font-semibold text-text-primary mb-3">
                    Theme
                  </h3>
                  <div className="flex gap-2">
                    {(["light", "dark"] as const).map((theme) => (
                      <Button
                        key={theme}
                        variant={
                          project.widget_theme === theme
                            ? "primary"
                            : "secondary"
                        }
                        onClick={() =>
                          handleSave({ widget_theme: theme })
                        }
                      >
                        {theme.charAt(0).toUpperCase() + theme.slice(1)}
                      </Button>
                    ))}
                  </div>
                </div>
                <EmbedCode projectId={id} />
              </div>
            </div>
          )}

          {tab === "settings" && (
            <Card className="p-6 max-w-lg">
              <RoundingSettings
                settings={settings}
                onChange={(newSettings) =>
                  handleSave({ settings: newSettings })
                }
              />
            </Card>
          )}
        </div>
      </main>
    </div>
  );
}
