import { clsx } from "clsx";

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

export function Card({ className, children, ...props }: CardProps) {
  return (
    <div
      className={clsx(
        "bg-white border border-border rounded-lg transition-all duration-normal hover:shadow-[0_1px_3px_rgba(0,0,0,0.08)]",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
