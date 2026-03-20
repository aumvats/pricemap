"use client";

import { clsx } from "clsx";
import { forwardRef } from "react";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, ...props }, ref) => {
    return (
      <input
        ref={ref}
        className={clsx(
          "h-10 w-full bg-white border border-border text-text-primary rounded-md px-3 font-body text-[15px] transition-all duration-fast ease-out placeholder:text-text-secondary focus:outline-none focus:border-primary focus:ring-[3px] focus:ring-primary/12",
          className
        )}
        {...props}
      />
    );
  }
);

Input.displayName = "Input";
