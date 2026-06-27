"use client";
import { useEffect, useState } from "react";
import type { DocumentType, Domain, DocStatus, GeneratedDocument, Intake, Section, Completeness } from "@/lib/model";
import { generateDocument } from "@/lib/generate";

const KEY = "ardentis-store-v2";

// ---- helpers purs (testables) ----
export function createDocument(dt: DocumentType, intake: Intake, today: Date = new Date()): GeneratedDocument {
  const sections = generateDocument(dt, intake, today);
  const at = today.toISOString();
  return {
    documentTypeId: dt.id,
    sections,
    status: "brouillon",
    version: 1,
    history: [{ version: 1, sections, at }],
    updatedAt: at,
  };
}

export function saveSections(doc: GeneratedDocument, sections: Section[], at: string): GeneratedDocument {
  const version = doc.version + 1;
  return {
    ...doc,
    sections,
    version,
    history: [...doc.history, { version, sections, at }],
    updatedAt: at,
  };
}

export function setStatus(doc: GeneratedDocument, status: DocStatus): GeneratedDocument {
  return { ...doc, status };
}

export function computeCompleteness(
  domains: Domain[], documentTypes: DocumentType[], documents: Record<string, GeneratedDocument>,
): Completeness {
  const isGenerated = (id: string) => documents[id] && documents[id].status !== "a_generer";
  const isValidated = (id: string) => documents[id]?.status === "valide";
  const byDomain = domains.map((d) => {
    const dts = documentTypes.filter((t) => t.domainId === d.id);
    return {
      domainId: d.id,
      total: dts.length,
      generated: dts.filter((t) => isGenerated(t.id)).length,
      validated: dts.filter((t) => isValidated(t.id)).length,
    };
  });
  return {
    total: documentTypes.length,
    generated: documentTypes.filter((t) => isGenerated(t.id)).length,
    validated: documentTypes.filter((t) => isValidated(t.id)).length,
    missingMandatory: documentTypes.filter((t) => t.mandatory && !isGenerated(t.id)).length,
    byDomain,
  };
}

// ---- hook React persistant ----
interface StoreState { intake: Intake; documents: Record<string, GeneratedDocument>; }
const EMPTY: StoreState = { intake: {}, documents: {} };

export function useStore() {
  const [state, setState] = useState<StoreState>(EMPTY);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setState({ ...EMPTY, ...JSON.parse(raw) });
    } catch {}
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) localStorage.setItem(KEY, JSON.stringify(state));
  }, [state, hydrated]);

  return {
    hydrated,
    intake: state.intake,
    documents: state.documents,
    setIntake: (intake: Intake) => setState((s) => ({ ...s, intake })),
    upsertDocument: (doc: GeneratedDocument) =>
      setState((s) => ({ ...s, documents: { ...s.documents, [doc.documentTypeId]: doc } })),
    reset: () => setState(EMPTY),
  };
}
