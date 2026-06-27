import type { Metadata } from "next";
import { Inter, Source_Serif_4 } from "next/font/google";
import { siteConfig } from "@/lib/siteConfig";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const display = Source_Serif_4({ subsets: ["latin"], variable: "--font-display", display: "swap", weight: ["400", "500", "600", "700"] });

export const metadata: Metadata = {
  title: `${siteConfig.name} — Générateur de documents NIS2`,
  description: "Générez tous vos documents de conformité NIS2, rangés par domaine, à partir d'une collecte unique. Brouillons à relire et valider — ne certifie pas la conformité.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${inter.variable} ${display.variable}`}>
      <body className="font-sans antialiased text-ink-900">{children}</body>
    </html>
  );
}
