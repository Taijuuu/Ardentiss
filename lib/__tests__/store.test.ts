import { describe, it, expect } from "vitest";
import { createDocument, saveSections, setStatus, computeCompleteness } from "@/lib/store";
import type { DocumentType, Domain, GeneratedDocument } from "@/lib/model";

const dt: DocumentType = { id: "gov-pssi", domainId: "d01", title: "PSSI", type: "politique", articleRef: "art. 21.2.a", mandatory: true };
const today = new Date("2026-06-26T10:00:00Z");

describe("createDocument", () => {
  it("crée un brouillon version 1 avec une entrée d'historique", () => {
    const doc = createDocument(dt, { raison_sociale: "Acme" }, today);
    expect(doc.documentTypeId).toBe("gov-pssi");
    expect(doc.status).toBe("brouillon");
    expect(doc.version).toBe(1);
    expect(doc.history).toHaveLength(1);
    expect(doc.sections.length).toBeGreaterThan(0);
  });
});

describe("saveSections", () => {
  it("incrémente la version et empile un snapshot d'historique", () => {
    const doc = createDocument(dt, { raison_sociale: "Acme" }, today);
    const edited = [{ heading: "1. Objet", body: "Texte édité" }];
    const next = saveSections(doc, edited, "2026-06-26T11:00:00Z");
    expect(next.version).toBe(2);
    expect(next.history).toHaveLength(2);
    expect(next.sections[0].body).toBe("Texte édité");
  });
});

describe("setStatus", () => {
  it("met à jour le statut sans toucher aux sections", () => {
    const doc = createDocument(dt, { raison_sociale: "Acme" }, today);
    expect(setStatus(doc, "valide").status).toBe("valide");
    expect(setStatus(doc, "valide").sections).toEqual(doc.sections);
  });
});

describe("computeCompleteness", () => {
  const domains: Domain[] = [
    { id: "d01", order: 1, title: "Gouvernance", articleRef: "art. 20" },
    { id: "d02", order: 2, title: "Risques", articleRef: "art. 21" },
  ];
  const types: DocumentType[] = [
    { id: "a", domainId: "d01", title: "A", type: "politique", articleRef: "x", mandatory: true },
    { id: "b", domainId: "d01", title: "B", type: "politique", articleRef: "x", mandatory: true },
    { id: "c", domainId: "d02", title: "C", type: "politique", articleRef: "x", mandatory: false },
  ];

  it("compte générés / validés / obligatoires manquants, et le détail par domaine", () => {
    const docs: Record<string, GeneratedDocument> = {
      a: { documentTypeId: "a", sections: [], status: "valide", version: 1, history: [], updatedAt: "" },
      b: { documentTypeId: "b", sections: [], status: "brouillon", version: 1, history: [], updatedAt: "" },
    };
    const c = computeCompleteness(domains, types, docs);
    expect(c.total).toBe(3);
    expect(c.generated).toBe(2);   // a, b
    expect(c.validated).toBe(1);   // a
    expect(c.missingMandatory).toBe(0); // a,b sont générés ; c n'est pas obligatoire
    const d01 = c.byDomain.find((x) => x.domainId === "d01")!;
    expect(d01).toMatchObject({ total: 2, generated: 2, validated: 1 });
  });

  it("compte un obligatoire non généré comme manquant", () => {
    const c = computeCompleteness(domains, types, {});
    expect(c.missingMandatory).toBe(2); // a et b obligatoires, non générés
  });
});
