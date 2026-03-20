"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import { TierEditor } from "@/components/features/TierEditor";
import { showToast } from "@/components/ui/Toast";
import type { Tier } from "@/types";

const CURRENCIES = [
  "USD", "EUR", "GBP", "JPY", "CHF", "CAD", "AUD",
  "SEK", "DKK", "NOK", "PLN", "CZK",
];

export default function NewProjectPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [tiers, setTiers] = useState<Tier[]>([{ name: "Default", price: 49 }]);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setSaving(true);
    try {
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          base_currency: currency,
          tiers: tiers.filter((t) => t.name && t.price > 0),
          price: tiers[0]?.price || 49,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        showToast(data.error || "Failed to create project", "error");
        return;
      }

      const project = await res.json();
      showToast("Project created!", "success");
      router.push(`/project/${project.id}`);
    } catch {
      showToast("Failed to create project", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <nav className="border-b border-border px-4 py-3">
        <div className="max-w-3xl mx-auto flex items-center gap-4">
          <Link
            href="/dashboard"
            className="text-sm text-text-secondary hover:text-text-primary transition-colors"
          >
            ← Dashboard
          </Link>
          <span className="font-heading font-semibold text-text-primary">
            New Project
          </span>
        </div>
      </nav>

      <main className="flex-1 px-4 py-8">
        <div className="max-w-lg mx-auto" style={{ animation: "fade-in-up 400ms ease-out both" }}>
          <Card className="p-6">
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-heading font-semibold text-text-primary mb-1">
                  Project Name
                </label>
                <Input
                  placeholder="e.g., My SaaS Product"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-heading font-semibold text-text-primary mb-1">
                  Base Currency
                </label>
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className="h-10 w-full px-3 bg-white border border-border rounded-md font-body text-[15px] text-text-primary transition-all duration-fast focus:outline-none focus:border-primary focus:ring-[3px] focus:ring-primary/12 cursor-pointer"
                >
                  {CURRENCIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <TierEditor tiers={tiers} onChange={setTiers} />

              <Button
                type="submit"
                disabled={saving || !name.trim()}
                className="w-full"
              >
                {saving ? "Creating..." : "Create Project"}
              </Button>
            </form>
          </Card>
        </div>
      </main>
    </div>
  );
}
