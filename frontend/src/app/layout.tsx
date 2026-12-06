import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  title: {
    default: "Online Laptop Traders - New, Used & Refurbished Laptops in Pakistan",
    template: "%s | Online Laptop Traders",
  },
  description:
    "Tested new, used and refurbished laptops from Dell, HP, Lenovo and Apple with shop warranty. Cash on delivery all over Pakistan.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">{children}</body>
    </html>
  );
}
