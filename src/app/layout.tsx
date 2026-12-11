import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "OMIX STATUS",
  description: "SERVICE HEALTH / UPTIME MONITORING / INCIDENT COMMUNICATION",
  metadataBase: new URL("https://status.omixsystems.store"),
  openGraph: {
    title: "OMIX STATUS",
    description: "REAL-TIME SERVICE STATUS AND INCIDENT UPDATES FOR OMIX DIGITAL SOLUTIONS",
    type: "website",
    images: [
      {
        url: "/omix-logo.jpeg",
        width: 1200,
        height: 630,
        alt: "OMIX STATUS",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "OMIX STATUS",
    description: "REAL-TIME SERVICE STATUS AND INCIDENT UPDATES",
    images: ["/omix-logo.jpeg"],
  },
  icons: {
    icon: "/omix-logo.jpeg",
    shortcut: "/omix-logo.jpeg",
    apple: "/omix-logo.jpeg",
  },
};

export const viewport: Viewport = {
  themeColor: "#0A0A0A",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="antialiased">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="min-h-screen bg-background text-text-primary font-micro">
        {children}
      </body>
    </html>
  );
}