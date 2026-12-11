import * as React from "react";
import { cn } from "@/lib/utils";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link";
  size?: "default" | "sm" | "lg" | "icon";
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", size = "default", ...props }, ref) => {
    const variants = {
      default: "bg-accent text-background border-accent hover:bg-accent-glow hover:border-accent-glow",
      destructive: "bg-danger text-white border-danger hover:bg-danger/90",
      outline: "bg-transparent text-text-primary border-border hover:bg-border hover:border-border-bright",
      secondary: "bg-surface-elevated text-text-primary border-border hover:bg-border",
      ghost: "bg-transparent text-text-secondary border-transparent hover:bg-border hover:text-text-primary",
      link: "bg-transparent text-accent border-transparent hover:text-accent-glow underline",
    };

    const sizes = {
      default: "h-10 px-4 py-2",
      sm: "h-8 px-3",
      lg: "h-12 px-6",
      icon: "h-10 w-10",
    };

    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center font-macro text-micro-sm border-2 transition-colors duration-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 disabled:border-border disabled:text-text-muted",
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button };