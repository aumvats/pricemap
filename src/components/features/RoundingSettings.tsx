"use client";

import type { ProjectSettings } from "@/types";
import { FALLBACK_COUNTRIES } from "@/lib/countries-data";

interface RoundingSettingsProps {
  settings: ProjectSettings;
  onChange: (settings: ProjectSettings) => void;
}

const ROUNDING_OPTIONS = [
  { value: "none", label: "No rounding", example: "46.83" },
  { value: ".99", label: "Round to .99", example: "46.99" },
  { value: ".00", label: "Round to .00", example: "47.00" },
  { value: ".95", label: "Round to .95", example: "46.95" },
] as const;

export function RoundingSettings({
  settings,
  onChange,
}: RoundingSettingsProps) {
  const toggleCountry = (code: string) => {
    const excluded = settings.excludedCountries.includes(code)
      ? settings.excludedCountries.filter((c) => c !== code)
      : [...settings.excludedCountries, code];
    onChange({ ...settings, excludedCountries: excluded });
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="font-heading font-semibold text-text-primary mb-3">
          Rounding Rule
        </h3>
        <div className="space-y-2">
          {ROUNDING_OPTIONS.map((opt) => (
            <label
              key={opt.value}
              className={`flex items-center gap-3 p-3 border rounded-md cursor-pointer transition-all duration-fast ${settings.roundingRule === opt.value ? "border-primary/30 bg-primary/[0.03]" : "border-border hover:bg-surface"}`}
            >
              <input
                type="radio"
                name="rounding"
                value={opt.value}
                checked={settings.roundingRule === opt.value}
                onChange={() =>
                  onChange({ ...settings, roundingRule: opt.value as ProjectSettings["roundingRule"] })
                }
                className="accent-primary"
              />
              <span className="text-text-primary">{opt.label}</span>
              <span className="text-text-secondary font-mono text-sm ml-auto">
                e.g., {opt.example}
              </span>
            </label>
          ))}
        </div>
      </div>

      <div>
        <h3 className="font-heading font-semibold text-text-primary mb-3">
          Excluded Countries
        </h3>
        <p className="text-sm text-text-secondary mb-3">
          Select countries to exclude from your pricing table.
        </p>
        <div className="max-h-48 overflow-y-auto border border-border rounded-md p-2 space-y-1">
          {FALLBACK_COUNTRIES.map((country) => (
            <label
              key={country.cca2}
              className="flex items-center gap-2 px-2 py-1 rounded hover:bg-surface cursor-pointer text-sm"
            >
              <input
                type="checkbox"
                checked={settings.excludedCountries.includes(country.cca2)}
                onChange={() => toggleCountry(country.cca2)}
                className="accent-primary"
              />
              <span>{country.name}</span>
              <span className="text-text-secondary font-mono text-xs ml-auto">
                {country.cca2}
              </span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}
