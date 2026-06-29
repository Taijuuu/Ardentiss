import { describe, it, expect } from "vitest";
import { bundleManifest } from "@/lib/exportBundle";
import type { Domain, DocumentType, GeneratedDocument } from "@/lib/model";

const domains: Domain[] = [
  { id: "d02", order: 2, title: "Analyse & gestion des risques", articleRef: "x" },
  { id: "d01", order: 1, title: "Gouvernance & pilotage", articleRef: "x" },
];
const types: DocumentType[] = [
  { id: "gov-pssi", domainId: "d01", title: "Politique de Sécurité des SI (PSSI)", type: "politique", articleRef: "x", mandatory: true },
  { id: "gov-reco", domainId: "d01", title: "Doc recommandé", type: "politique", articleRef: "x", mandatory: false },
  { id: "risk-x", domainId: "d02", title: "Cartographie des risques", type: "registre", articleRef: "x", mandatory: true },
];
const gen = (id: string, status: GeneratedDocument["status"]): GeneratedDocument =>
  ({ documentTypeId: id, sections: [], status, version: 1, history: [], updatedAt: "" });

describe("bundleManifest", () => {
  it("n'inclut que les générés, triés par order de domaine, chemins NN-domaine/doc.pdf", () => {
    const docs = { "gov-pssi": gen("gov-pssi", "brouillon"), "risk-x": gen("risk-x", "valide") };
    const m = bundleManifest(domains, types, docs, false);
    expect(m.map((e) => e.documentTypeId)).toEqual(["gov-pssi", "risk-x"]);
    expect(m[0].path).toBe("01-gouvernance-pilotage/politique-de-securite-des-si-pssi.pdf");
    expect(m[1].path).toBe("02-analyse-gestion-des-risques/cartographie-des-risques.pdf");
  });
  it("exclut les documents non générés", () => {
    const docs = { "gov-pssi": gen("gov-pssi", "brouillon") };
    expect(bundleManifest(domains, types, docs, false).map((e) => e.documentTypeId)).toEqual(["gov-pssi"]);
  });
  it("filtre les recommandés quand onlyMandatory", () => {
    const docs = { "gov-pssi": gen("gov-pssi", "brouillon"), "gov-reco": gen("gov-reco", "brouillon") };
    expect(bundleManifest(domains, types, docs, true).map((e) => e.documentTypeId)).toEqual(["gov-pssi"]);
  });
  it("renvoie un manifeste vide si rien n'est généré", () => {
    expect(bundleManifest(domains, types, {}, false)).toEqual([]);
  });
});
