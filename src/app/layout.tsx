import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "@/components/providers";

export const metadata: Metadata = {
  title: "DigiMart — Digital Asset Marketplace",
  description:
    "Discover, purchase, and sell premium digital assets, UI kits, templates, source code, and creative resources on DigiMart.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-white text-[#0a0a0a] font-sans selection:bg-[#ed6507]/15">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
