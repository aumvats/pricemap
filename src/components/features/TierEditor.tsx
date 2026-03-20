"use client";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import type { Tier } from "@/types";

interface TierEditorProps {
  tiers: Tier[];
  onChange: (tiers: Tier[]) => void;
}

export function TierEditor({ tiers, onChange }: TierEditorProps) {
  const addTier = () => {
    if (tiers.length >= 3) return;
    onChange([...tiers, { name: "", price: 0 }]);
  };

  const removeTier = (index: number) => {
    onChange(tiers.filter((_, i) => i !== index));
  };

  const updateTier = (index: number, field: keyof Tier, value: string | number) => {
    const updated = tiers.map((t, i) =>
      i === index ? { ...t, [field]: value } : t
    );
    onChange(updated);
  };

  return (
    <div className="space-y-3">
      <label className="block text-sm font-heading font-semibold text-text-primary">
        Pricing Tiers (up to 3)
      </label>
      {tiers.map((tier, i) => (
        <div key={i} className="flex items-center gap-2">
          <Input
            placeholder="Tier name (e.g., Starter)"
            value={tier.name}
            onChange={(e) => updateTier(i, "name", e.target.value)}
            className="flex-1"
          />
          <Input
            type="number"
            placeholder="Price"
            value={tier.price || ""}
            onChange={(e) =>
              updateTier(i, "price", parseFloat(e.target.value) || 0)
            }
            className="w-32 font-mono"
            min="0"
            step="0.01"
          />
          {tiers.length > 1 && (
            <Button
              type="button"
              variant="ghost"
              onClick={() => removeTier(i)}
              className="text-error px-2"
            >
              Remove
            </Button>
          )}
        </div>
      ))}
      {tiers.length < 3 && (
        <Button type="button" variant="secondary" onClick={addTier}>
          + Add Tier
        </Button>
      )}
    </div>
  );
}
