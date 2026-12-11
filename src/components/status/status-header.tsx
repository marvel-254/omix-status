import Link from "next/link";
import { cn } from "@/lib/utils";

export function StatusHeader() {
  return (
    <header className={cn(
      "sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80"
    )}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/" className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-info text-white font-bold text-sm">
                OMIX
              </div>
              <span className="font-semibold text-text-primary text-lg">STATUS</span>
            </Link>
            <nav className="hidden md:flex items-center gap-6">
              <Link href="/" className="text-sm font-medium text-text-secondary hover:text-text-primary transition-colors">
                Overview
              </Link>
              <Link href="/history" className="text-sm font-medium text-text-secondary hover:text-text-primary transition-colors">
                History
              </Link>
              <Link href="/subscribe" className="text-sm font-medium text-text-secondary hover:text-text-primary transition-colors">
                Subscribe
              </Link>
            </nav>
          </div>
          <div className="flex items-center gap-4">
            <a
              href="https://omixsystems.store"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-text-secondary hover:text-text-primary transition-colors"
            >
              omixsystems.store
            </a>
          </div>
        </div>
      </div>
    </header>
  );
}
