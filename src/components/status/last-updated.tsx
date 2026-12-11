import { cn } from "@/lib/utils";

interface LastUpdatedProps {
  timestamp: Date;
  className?: string;
}

export function LastUpdated({ timestamp, className }: LastUpdatedProps) {
  return (
    <div className={cn("flex items-center gap-2 font-micro text-micro-sm text-text-muted", className)}>
      <span className="animate-blink">■</span>
      <data value={timestamp.toISOString()}>
        SYNC: {timestamp.toLocaleString("en-US", {
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false,
        })} UTC
      </data>
    </div>
  );
}