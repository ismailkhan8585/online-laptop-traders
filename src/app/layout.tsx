import type { Metadata, Viewport } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"], display: "swap" });
const display = Plus_Jakarta_Sans({ variable: "--font-jakarta", subsets: ["latin"], weight: ["600", "700", "800"], display: "swap" });

export const metadata: Metadata = {
  // Absolute base for canonical / Open Graph URLs. Set NEXT_PUBLIC_SITE_URL to the live domain.
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: {
    default: "Online Laptop Traders - New, Used & Refurbished Laptops in Pakistan",
    template: "%s | Online Laptop Traders",
  },
  description:
    "Tested new, used and refurbished laptops from Dell, HP, Lenovo and Apple with shop warranty. Cash on delivery all over Pakistan.",
  // Favicons come from the file conventions src/app/favicon.ico, icon.png and apple-icon.png (npm run logo:build).
  openGraph: {
    type: "website",
    siteName: "Online Laptop Traders",
    images: [{ url: "/brand/og-image.png", width: 1200, height: 630, alt: "Online Laptop Traders" }],
  },
  twitter: {
    card: "summary_large_image",
    images: ["/brand/og-image.png"],
  },
};

// viewport-fit=cover makes env(safe-area-inset-bottom) work, so the mobile bottom bar clears the iPhone home indicator.
export const viewport: Viewport = {
  viewportFit: "cover",
  themeColor: "#0B1A3D",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${display.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">{children}</body>
    </html>
  );
}
