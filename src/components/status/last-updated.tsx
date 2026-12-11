import { cn } from "@/lib/utils";
import { RefreshCw } from "lucide-react";

interface LastUpdatedProps {
  timestamp: Date;
  className?: string;
}

export function LastUpdated({ timestamp, className }: LastUpdatedProps) {
  return (
    <div className={cn("flex items-center gap-2 text-xs text-text-secondary", className)}>
      <RefreshCw className="h-3.5 w-3.5" />
      <span>Last updated: {timestamp.toLocaleString()}</span>
    </div>
  );
}
