import Link from "next/link";
import { siteConfig } from "@/lib/siteConfig";

export default function Home() {
  return (
    <main className="container-page py-24">
      <p className="eyebrow">{siteConfig.name}</p>
      <h1 className="font-display text-4xl sm:text-5xl text-ink-900 mt-3 max-w-2xl">
        Mesurez votre préparation NIS2 en quelques minutes
      </h1>
      <p className="mt-5 text-lg text-ink-600 max-w-xl">
        Un test indicatif qui évalue votre complétude par objectif ReCyF et
        produit un plan d'action priorisé. {siteConfig.name} ne certifie pas la
        conformité : seul un auditeur ou l'ANSSI peut la trancher.
      </p>
      <div className="mt-8">
        <Link href="/diagnostic" className="btn-primary">Commencer le test</Link>
      </div>
    </main>
  );
}
