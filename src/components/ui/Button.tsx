"use client";

import { clsx } from "clsx";

type ButtonVariant = "primary" | "secondary" | "ghost";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  children: React.ReactNode;
}

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    "bg-primary text-white hover:bg-[#1d4ed8] active:bg-[#1e40af]",
  secondary:
    "bg-white text-text-primary border border-border hover:shadow-sm hover:border-border/80 active:bg-surface",
  ghost:
    "bg-transparent text-text-secondary hover:text-text-primary hover:bg-surface active:bg-surface/80",
};

export function Button({
  variant = "primary",
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={clsx(
        "inline-flex items-center justify-center h-10 px-4 rounded-md font-body font-medium text-[15px] transition-all duration-fast ease-out cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-primary/12 active:scale-[0.97]",
        variantStyles[variant],
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}
