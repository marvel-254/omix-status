import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Tactical Telemetry Dark Substrate
        background: "#0A0A0A",
        surface: "#121212",
        "surface-elevated": "#1A1A1A",
        border: "#2A2A2A",
        "border-bright": "#3A3A3A",
        "text-primary": "#EAEAEA",
        "text-secondary": "#888888",
        "text-muted": "#555555",
        // Hazard Red Accent
        accent: "#E61919",
        "accent-glow": "#FF2A2A",
        // Terminal Green (single element only)
        terminal: "#4AF626",
        // Status colors
        success: "#22C55E",
        warning: "#F59E0B",
        danger: "#EF4444",
        info: "#3B82F6",
        unknown: "#64748B",
      },
      fontFamily: {
        // Macro: Heavy sans-serif for headers
        macro: ["Archivo Black", "Inter", "system-ui", "sans-serif"],
        // Micro: Monospace for data/telemetry
        micro: ["JetBrains Mono", "IBM Plex Mono", "Space Mono", "monospace"],
        // Textural: High-contrast serif (sparingly)
        textural: ["Playfair Display", "Georgia", "serif"],
      },
      fontSize: {
        // Fluid macro typography
        "macro-xl": ["clamp(3rem, 8vw, 8rem)", { lineHeight: "0.85", letterSpacing: "-0.04em" }],
        "macro-lg": ["clamp(2rem, 5vw, 4rem)", { lineHeight: "0.9", letterSpacing: "-0.03em" }],
        "macro-md": ["clamp(1.5rem, 3vw, 2.5rem)", { lineHeight: "0.95", letterSpacing: "-0.02em" }],
        "macro-sm": ["clamp(1.125rem, 2vw, 1.5rem)", { lineHeight: "1", letterSpacing: "-0.01em" }],
        // Micro typography
        "micro-lg": ["0.875rem", { lineHeight: "1.3", letterSpacing: "0.08em" }],
        "micro-md": ["0.75rem", { lineHeight: "1.4", letterSpacing: "0.1em" }],
        "micro-sm": ["0.625rem", { lineHeight: "1.5", letterSpacing: "0.12em" }],
      },
      spacing: {
        "grid": "1px",
        "gutter": "1px",
      },
      borderWidth: {
        "hair": "1px",
        "thick": "2px",
      },
      boxShadow: {
        // No soft shadows - only hard edges
        "none": "none",
        "hard": "0 0 0 1px currentColor",
        "inner-hard": "inset 0 0 0 1px currentColor",
      },
      backgroundImage: {
        "scanlines": "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.15) 2px, rgba(0,0,0,0.15) 4px)",
        "noise": "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='0.03'/%3E%3C/svg%3E\")",
        "grid-pattern": "linear-gradient(90deg, #2A2A2A 1px, transparent 1px), linear-gradient(#2A2A2A 1px, transparent 1px)",
      },
      backgroundSize: {
        "grid-pattern": "24px 24px",
      },
    },
  },
  plugins: [],
};

export default config;