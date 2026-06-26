import type { Metadata } from "next";
import { Inter, Source_Serif_4 } from "next/font/google";
import { siteConfig } from "@/lib/siteConfig";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const display = Source_Serif_4({ subsets: ["latin"], variable: "--font-display", display: "swap", weight: ["400", "500", "600", "700"] });

export const metadata: Metadata = {
  title: `${siteConfig.name} — Test de préparation NIS2`,
  description: "Évaluez votre préparation NIS2/ReCyF et obtenez un plan d'action priorisé. Outil indicatif — ne certifie pas la conformité.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${inter.variable} ${display.variable}`}>
      <body className="font-sans antialiased text-ink-900">{children}</body>
    </html>
  );
}
