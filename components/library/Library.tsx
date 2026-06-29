"use client";
import { useState } from "react";
import { domains, documentTypes } from "@/content/catalogue";
import { useStore } from "@/lib/store";
import { createDocument, computeCompleteness } from "@/lib/store";
import { downloadFullDossier } from "@/lib/exportBundle";
import { CompletenessBar } from "./CompletenessBar";
import { DomainSection } from "./DomainSection";

export function Library() {
  const store = useStore();
  const [onlyMandatory, setOnlyMandatory] = useState(false);
  const [busy, setBusy] = useState(false);
  if (!store.hydrated) return null;

  const completeness = computeCompleteness(domains, documentTypes, store.documents);
  const visibleTypes = onlyMandatory ? documentTypes.filter((t) => t.mandatory) : documentTypes;

  const org = (store.intake.raison_sociale as string) || "";
  const handleDossier = async () => {
    setBusy(true);
    try {
      await downloadFullDossier(domains, documentTypes, store.documents, org, onlyMandatory);
    } finally {
      setBusy(false);
    }
  };

  const generateAll = () => {
    for (const dt of visibleTypes) {
      if (!store.documents[dt.id]) store.upsertDocument(createDocument(dt, store.intake));
    }
  };

  const regenerateAll = () => {
    const targets = visibleTypes.filter((dt) => store.documents[dt.id]);
    if (targets.length === 0) return;
    if (!window.confirm(`Régénérer ${targets.length} document(s) depuis votre profil ? Les éditions manuelles de ces documents seront remplacées.`)) return;
    for (const dt of targets) store.upsertDocument(createDocument(dt, store.intake));
  };

  const ordered = [...domains].sort((a, b) => a.order - b.order);

  return (
    <main className="container-page py-12 max-w-4xl space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Bibliothèque NIS2</p>
          <h1 className="font-display text-3xl text-ink-900">Vos documents par domaine</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn-primary" onClick={generateAll}>Tout générer</button>
          <button type="button" className="btn-secondary" onClick={regenerateAll} disabled={!visibleTypes.some((dt) => store.documents[dt.id])}>Régénérer tout</button>
          <button type="button" className="btn-primary" disabled={busy || completeness.generated === 0} onClick={handleDossier}>
            {busy ? "Préparation…" : "Télécharger le dossier"}
          </button>
        </div>
      </header>

      <CompletenessBar c={completeness} />

      <label className="flex items-center gap-2 text-sm text-ink-700">
        <input type="checkbox" checked={onlyMandatory} onChange={(e) => setOnlyMandatory(e.target.checked)} />
        Afficher uniquement les documents obligatoires
      </label>

      <div className="space-y-10">
        {ordered.map((d) => {
          const types = visibleTypes.filter((t) => t.domainId === d.id);
          if (types.length === 0) return null;
          return <DomainSection key={d.id} domain={d} types={types} documents={store.documents} org={org} />;
        })}
      </div>
    </main>
  );
}
