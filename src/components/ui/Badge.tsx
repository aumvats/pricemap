import { clsx } from "clsx";

type BadgeVariant = "success" | "warning" | "error" | "info";

interface BadgeProps {
  variant?: BadgeVariant;
  children: React.ReactNode;
  className?: string;
}

const variantStyles: Record<BadgeVariant, string> = {
  success: "bg-success/10 text-success",
  warning: "bg-warning/10 text-warning",
  error: "bg-error/10 text-error",
  info: "bg-primary/10 text-primary",
};

export function Badge({ variant = "info", className, children }: BadgeProps) {
  return (
    <span
      className={clsx(
        "inline-flex items-center h-6 px-2.5 rounded-full text-[13px] font-semibold",
        variantStyles[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
