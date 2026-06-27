import Link from "next/link";
import { siteConfig } from "@/lib/siteConfig";
import { Nav } from "@/components/Nav";

export default function Home() {
  return (
    <>
      <Nav />
      <main className="container-page py-24">
        <p className="eyebrow">{siteConfig.name} · Conformité NIS2</p>
        <h1 className="font-display text-4xl sm:text-5xl text-ink-900 mt-3 max-w-3xl">
          Générez tous vos documents NIS2, rangés par domaine
        </h1>
        <p className="mt-5 text-lg text-ink-600 max-w-2xl">
          Renseignez votre organisation une fois. {siteConfig.name} génère l'ensemble
          des politiques, procédures, plans et registres attendus par NIS2 — à relire,
          éditer, valider et télécharger. {siteConfig.name} ne certifie pas la conformité :
          les documents sont des brouillons à valider par un humain.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/intake" className="btn-primary">Renseigner mon organisation</Link>
          <Link href="/bibliotheque" className="btn-secondary">Voir les documents</Link>
        </div>
      </main>
    </>
  );
}
