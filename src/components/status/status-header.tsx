import Link from "next/link";
import Image from "next/image";
import { cn } from "@/lib/utils";

export function StatusHeader() {
  return (
    <header className={cn(
      "sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/90"
    )}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between border-b border-border">
          <div className="flex items-center gap-4">
            <Link href="/" className="flex items-center gap-3" aria-label="OMIX Status Home">
              <div className="relative h-10 w-10 flex-shrink-0">
                <Image
                  src="/omix-logo.jpeg"
                  alt="OMIX"
                  fill
                  className="object-cover"
                  priority
                  sizes="40px"
                />
              </div>
              <span className="font-macro text-macro-sm tracking-tight">STATUS</span>
            </Link>
            <nav className="hidden md:flex items-center gap-8 border-l border-border pl-8">
              <Link href="/" className="font-micro text-micro-md hover:text-accent transition-colors">
                OVERVIEW
              </Link>
              <Link href="/history" className="font-micro text-micro-md hover:text-accent transition-colors">
                HISTORY
              </Link>
              <Link href="/subscribe" className="font-micro text-micro-md hover:text-accent transition-colors">
                SUBSCRIBE
              </Link>
            </nav>
          </div>
          <div className="flex items-center gap-4">
            <a
              href="https://omixsystems.store"
              target="_blank"
              rel="noopener noreferrer"
              className="font-micro text-micro-md text-text-secondary hover:text-accent transition-colors"
            >
              OMIXSYSTEMS.STORE
            </a>
          </div>
        </div>
      </div>
    </header>
  );
}