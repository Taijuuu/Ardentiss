"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { documentTypes } from "@/content/catalogue";
import { useStore, createDocument, saveSections, setStatus } from "@/lib/store";
import { Disclaimer } from "@/components/diagnostic/Disclaimer";
import { SectionEditor } from "./SectionEditor";
import type { DocStatus, Section } from "@/lib/model";
import { downloadPdf } from "@/lib/exportPdf";
import { downloadDocx } from "@/lib/exportDocx";

const NEXT_STATUS: Record<string, DocStatus> = { brouillon: "en_revue", en_revue: "valide" };

export function DocumentView({ id }: { id: string }) {
  const store = useStore();
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<Section[] | null>(null);

  if (!store.hydrated) return null;
  const dt = documentTypes.find((d) => d.id === id);
  if (!dt) return <main className="container-page py-16"><p className="text-ink-600">Document inconnu. <button className="underline" onClick={() => router.push("/bibliotheque")}>Retour à la bibliothèque</button></p></main>;

  const doc = store.documents[id];

  const generate = () => store.upsertDocument(createDocument(dt, store.intake));
  const startEdit = () => { setDraft(doc!.sections.map((s) => ({ ...s }))); setEditing(true); };
  const editSection = (i: number, body: string) =>
    setDraft((d) => d ? d.map((s, idx) => (idx === i ? { ...s, body } : s)) : d);
  const save = () => { if (draft) store.upsertDocument(saveSections(doc!, draft, new Date().toISOString())); setEditing(false); setDraft(null); };
  const advance = () => { const ns = NEXT_STATUS[doc!.status]; if (ns) store.upsertDocument(setStatus(doc!, ns)); };

  return (
    <main className="container-page py-12 max-w-3xl space-y-6">
      <button type="button" className="text-sm text-ink-600 hover:text-ink-900" onClick={() => router.push("/bibliotheque")}>← Bibliothèque</button>

      <header>
        <p className="eyebrow">{dt.articleRef} · {dt.mandatory ? "obligatoire" : "recommandé"}</p>
        <h1 className="font-display text-3xl text-ink-900">{dt.title}</h1>
      </header>

      {!doc ? (
        <div className="card p-8 text-center space-y-4">
          <p className="text-ink-600">Ce document n'a pas encore été généré.</p>
          <button type="button" className="btn-primary" onClick={generate}>Générer le document</button>
        </div>
      ) : (
        <>
          {doc.status !== "valide" && <Disclaimer>Brouillon généré — à relire et valider. Référence NIS2 : {dt.articleRef}.</Disclaimer>}

          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn-secondary" onClick={generate}>Régénérer</button>
            {!editing && <button type="button" className="btn-secondary" onClick={startEdit}>Éditer</button>}
            {editing && <button type="button" className="btn-primary" onClick={save}>Enregistrer (v{doc.version + 1})</button>}
            {NEXT_STATUS[doc.status] && <button type="button" className="btn-secondary" onClick={advance}>Passer en « {NEXT_STATUS[doc.status] === "en_revue" ? "revue" : "validé"} »</button>}
            <button type="button" className="btn-secondary" onClick={() => downloadPdf(dt, doc!, (store.intake.raison_sociale as string) || "")}>PDF</button>
            <button type="button" className="btn-secondary" onClick={() => downloadDocx(dt, doc!, (store.intake.raison_sociale as string) || "")}>DOCX</button>
            <span className="text-sm text-ink-600 self-center">Version {doc.version} · {doc.history.length} version(s)</span>
          </div>

          {editing
            ? <SectionEditor sections={draft!} onChange={editSection} />
            : <article className="space-y-5">
                {doc.sections.map((s, i) => (
                  <div key={i}>
                    <h2 className="font-display text-lg text-ink-900">{s.heading}</h2>
                    <p className="text-ink-700 whitespace-pre-wrap text-sm mt-1">{s.body}</p>
                  </div>
                ))}
              </article>}
        </>
      )}
    </main>
  );
}
