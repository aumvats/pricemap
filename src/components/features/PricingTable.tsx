"use client";

import type { PricingRow, Tier } from "@/types";
import { formatPrice } from "@/lib/pricing";
import { PricingTableCell } from "./PricingTableCell";

interface PricingTableProps {
  rows: PricingRow[];
  tiers: Tier[];
  isLoading?: boolean;
  editable?: boolean;
  onOverride?: (countryCode: string, tierIdx: number, value: number | null) => void;
}

function SkeletonRows() {
  return (
    <>
      {Array.from({ length: 12 }).map((_, i) => (
        <tr key={i}>
          <td className="px-4 py-3">
            <div
              className="h-4 bg-surface rounded w-6"
              style={{ animation: "pulse-skeleton 2s ease-in-out infinite" }}
            />
          </td>
          <td className="px-4 py-3">
            <div
              className="h-4 bg-surface rounded w-24"
              style={{ animation: "pulse-skeleton 2s ease-in-out infinite" }}
            />
          </td>
          <td className="px-4 py-3">
            <div
              className="h-4 bg-surface rounded w-10"
              style={{ animation: "pulse-skeleton 2s ease-in-out infinite" }}
            />
          </td>
          <td className="px-4 py-3">
            <div
              className="h-4 bg-surface rounded w-16 ml-auto"
              style={{ animation: "pulse-skeleton 2s ease-in-out infinite" }}
            />
          </td>
          <td className="px-4 py-3">
            <div
              className="h-4 bg-surface rounded w-10"
              style={{ animation: "pulse-skeleton 2s ease-in-out infinite" }}
            />
          </td>
          <td className="px-4 py-3">
            <div
              className="h-4 bg-surface rounded w-20 ml-auto"
              style={{ animation: "pulse-skeleton 2s ease-in-out infinite" }}
            />
          </td>
        </tr>
      ))}
    </>
  );
}

export function PricingTable({
  rows,
  tiers,
  isLoading,
  editable,
  onOverride,
}: PricingTableProps) {
  // Group rows by region
  const groups: Record<string, PricingRow[]> = {};
  for (const row of rows) {
    const region = row.country.region;
    if (!groups[region]) groups[region] = [];
    groups[region].push(row);
  }

  const regionOrder = ["Europe", "Asia-Pacific", "Americas", "Other"];
  const sortedRegions = regionOrder.filter((r) => groups[r]?.length);

  let globalIndex = 0;

  return (
    <div className="w-full overflow-x-auto border border-border rounded-lg">
      <table className="w-full text-left text-[15px]">
        <thead>
          <tr className="bg-surface">
            <th className="px-4 py-3 font-heading font-semibold text-text-primary w-8" />
            <th className="px-4 py-3 font-heading font-semibold text-text-primary">
              Country
            </th>
            <th className="px-4 py-3 font-heading font-semibold text-text-secondary font-mono">
              Code
            </th>
            {tiers.map((tier, i) => (
              <th
                key={i}
                className="px-4 py-3 font-heading font-semibold text-text-primary text-right"
              >
                {tier.name}
              </th>
            ))}
            <th className="px-4 py-3 font-heading font-semibold text-text-secondary text-right">
              VAT %
            </th>
            {tiers.map((tier, i) => (
              <th
                key={`total-${i}`}
                className="px-4 py-3 font-heading font-semibold text-text-primary text-right"
              >
                {tier.name} + Tax
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {isLoading ? (
            <SkeletonRows />
          ) : (
            sortedRegions.map((region) => (
              <RegionGroup
                key={region}
                region={region}
                rows={groups[region]}
                tiers={tiers}
                startIndex={(() => {
                  const idx = globalIndex;
                  globalIndex += groups[region].length + 1;
                  return idx;
                })()}
                editable={editable}
                onOverride={onOverride}
              />
            ))
          )}
        </tbody>
      </table>
      {!isLoading && rows.length === 0 && (
        <div className="py-12 text-center text-text-secondary">
          <p className="text-lg font-heading font-semibold mb-2">
            No pricing data available
          </p>
          <p>Enter a price above to generate your pricing table.</p>
        </div>
      )}
    </div>
  );
}

function RegionGroup({
  region,
  rows,
  tiers,
  startIndex,
  editable,
  onOverride,
}: {
  region: string;
  rows: PricingRow[];
  tiers: Tier[];
  startIndex: number;
  editable?: boolean;
  onOverride?: (countryCode: string, tierIdx: number, value: number | null) => void;
}) {
  const totalCols = 3 + tiers.length * 2;
  return (
    <>
      <tr className="bg-surface sticky top-0 z-10">
        <td
          colSpan={totalCols}
          className="px-4 py-2.5 font-heading font-semibold text-text-primary text-[13px] uppercase tracking-wide"
        >
          {region}
        </td>
      </tr>
      {rows.map((row, i) => {
        const delay = (startIndex + i + 1) * 30;
        return (
          <tr
            key={row.country.cca2}
            className={`${i % 2 === 0 ? "bg-white" : "bg-surface"} hover:bg-primary/[0.02] transition-colors`}
            style={{
              animation: `stagger-row 300ms ease-out ${delay}ms both`,
            }}
          >
            <td className="px-4 py-3 w-8">
              {row.country.flag ? (
                // eslint-disable-next-line @next/next/no-img-element -- external flag SVGs from restcountries.com
                <img
                  src={row.country.flag}
                  alt={`${row.country.name} flag`}
                  className="w-6 h-4 object-cover rounded-sm"
                />
              ) : (
                <span className="text-xs font-mono text-text-secondary">
                  {row.country.cca2}
                </span>
              )}
            </td>
            <td className="px-4 py-3 font-body">{row.country.name}</td>
            <td className="px-4 py-3 font-mono text-text-secondary text-sm">
              {row.country.currencyCode}
            </td>
            {row.localPrices.map((price, tierIdx) => (
              <td
                key={`local-${tierIdx}`}
                className="px-4 py-3 font-mono text-right"
              >
                {formatPrice(price, row.country.currencyCode)}
              </td>
            ))}
            <td className="px-4 py-3 text-right text-text-secondary">
              {(row.vatRate * 100).toFixed((Math.round(row.vatRate * 1000) / 10) % 1 === 0 ? 0 : 1)}%
            </td>
            {row.totalsWithTax.map((total, tierIdx) => (
              <td
                key={`total-${tierIdx}`}
                className="px-4 py-3 font-mono font-semibold text-right"
              >
                {editable ? (
                  <PricingTableCell
                    value={total}
                    currencyCode={row.country.currencyCode}
                    isOverride={row.overrides[tierIdx] !== undefined}
                    autoCalcValue={
                      row.localPrices[tierIdx] * (1 + row.vatRate)
                    }
                    onSave={(v) =>
                      onOverride?.(row.country.cca2, tierIdx, v)
                    }
                    onReset={() =>
                      onOverride?.(row.country.cca2, tierIdx, null)
                    }
                  />
                ) : (
                  formatPrice(total, row.country.currencyCode)
                )}
              </td>
            ))}
          </tr>
        );
      })}
    </>
  );
}
