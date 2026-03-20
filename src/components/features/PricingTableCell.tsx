"use client";

import { useState, useRef, useEffect } from "react";
import { formatPrice } from "@/lib/pricing";

interface PricingTableCellProps {
  value: number;
  currencyCode: string;
  isOverride: boolean;
  autoCalcValue: number;
  onSave: (value: number) => void;
  onReset: () => void;
}

export function PricingTableCell({
  value,
  currencyCode,
  isOverride,
  autoCalcValue,
  onSave,
  onReset,
}: PricingTableCellProps) {
  const [editing, setEditing] = useState(false);
  const [editValue, setEditValue] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [editing]);

  const handleClick = () => {
    setEditValue(value.toFixed(2));
    setEditing(true);
  };

  const handleSave = () => {
    const num = parseFloat(editValue);
    if (!isNaN(num) && num >= 0) {
      onSave(num);
    }
    setEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleSave();
    if (e.key === "Escape") setEditing(false);
  };

  if (editing) {
    return (
      <input
        ref={inputRef}
        type="number"
        value={editValue}
        onChange={(e) => setEditValue(e.target.value)}
        onBlur={handleSave}
        onKeyDown={handleKeyDown}
        className="w-24 h-8 px-2 text-right font-mono text-sm bg-primary/5 border border-primary rounded text-text-primary focus:outline-none"
        step="0.01"
        min="0"
      />
    );
  }

  return (
    <span
      role="button"
      tabIndex={0}
      className="cursor-pointer inline-flex items-center gap-1 hover:text-primary transition-colors"
      onClick={handleClick}
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") handleClick(); }}
      aria-label={`Edit price: ${formatPrice(value, currencyCode)}`}
    >
      {formatPrice(value, currencyCode)}
      {isOverride && (
        <span
          role="button"
          tabIndex={0}
          className="inline-block w-2 h-2 rounded-full bg-primary flex-shrink-0"
          title={`Manual override. Auto-calculated: ${formatPrice(autoCalcValue, currencyCode)}`}
          aria-label={`Reset to auto-calculated: ${formatPrice(autoCalcValue, currencyCode)}`}
          onClick={(e) => {
            e.stopPropagation();
            onReset();
          }}
          onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.stopPropagation(); onReset(); } }}
        />
      )}
    </span>
  );
}
