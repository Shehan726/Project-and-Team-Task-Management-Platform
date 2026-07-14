import { SelectHTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";

export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement>>(
  ({ className, children, ...props }, ref) => (
    <select
      ref={ref}
      className={cn(
        "w-full appearance-none rounded-lg border border-line bg-white bg-no-repeat px-3 py-2.5 pr-9 text-sm text-ink outline-none transition-colors cursor-pointer",
        "focus:border-indigo focus:ring-4 focus:ring-indigo/10",
        "disabled:bg-gray-50 disabled:text-slate disabled:cursor-not-allowed",
        className
      )}
      style={{
        backgroundImage:
          "url('data:image/svg+xml;utf8,<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"12\" height=\"8\" viewBox=\"0 0 12 8\"><path d=\"M1 1l5 5 5-5\" stroke=\"%2364748B\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/></svg>')",
        backgroundPosition: "right 12px center",
      }}
      {...props}
    >
      {children}
    </select>
  )
);
Select.displayName = "Select";
