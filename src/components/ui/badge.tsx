import * as React from "react";
import { cn } from "@/lib/utils";

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "outline" | "success" | "warning" | "danger" | "info" | "unknown";
}

const badgeVariants = {
  default: "bg-border text-text-primary border-border",
  outline: "bg-transparent text-text-secondary border-border",
  success: "bg-success/10 text-success border-success",
  warning: "bg-warning/10 text-warning border-warning",
  danger: "bg-danger/10 text-danger border-danger",
  info: "bg-info/10 text-info border-info",
  unknown: "bg-unknown/10 text-unknown border-unknown",
};

export function Badge({
  className,
  variant = "default",
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center font-macro text-micro-sm border-2 uppercase",
        badgeVariants[variant],
        className
      )}
      {...props}
    />
  );
}