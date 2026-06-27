import Link from "next/link";
import { siteConfig } from "@/lib/siteConfig";

export function Nav() {
  return (
    <header className="border-b border-cloud-200">
      <nav className="container-page flex items-center justify-between h-16">
        <Link href="/" className="font-display text-lg text-ink-900">{siteConfig.name}</Link>
        <div className="flex items-center gap-6 text-sm">
          <Link href="/intake" className="text-ink-600 hover:text-ink-900">Mon profil</Link>
          <Link href="/bibliotheque" className="btn-primary">Mes documents</Link>
        </div>
      </nav>
    </header>
  );
}
