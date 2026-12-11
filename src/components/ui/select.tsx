import * as React from "react";
import { cn } from "@/lib/utils";

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {}

const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, ...props }, ref) => (
    <select
      className={cn(
        "flex h-10 w-full border-2 border-border bg-surface px-3 py-2 font-micro text-micro-sm text-text-primary focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 disabled:cursor-not-allowed disabled:opacity-50 disabled:border-border",
        className
      )}
      ref={ref}
      {...props}
    />
  )
);
Select.displayName = "Select";
export { Select };