import { describe, it, expect } from "vitest";
import { generateDocument } from "@/lib/generate";
import type { DocumentType, Intake } from "@/lib/model";

const dt: DocumentType = { id: "access-controle", domainId: "d04", title: "Politique de contrôle d'accès", type: "politique", articleRef: "art. 21.2.j", mandatory: true };
const today = new Date("2026-06-26T10:00:00Z");

describe("generateDocument", () => {
  it("remplit les variables depuis l'intake et les méta du document", () => {
    const intake: Intake = { raison_sociale: "Acme SAS", perimetre: "SI de production", rssi: "J. Martin" };
    const out = generateDocument(dt, intake, today);
    const joined = out.map((s) => s.heading + " " + s.body).join("\n");
    expect(joined).toContain("Acme SAS");
    expect(joined).toContain("SI de production");
    expect(joined).toContain("J. Martin");
    expect(joined).toContain("art. 21.2.j");      // {{article}}
    expect(joined).toContain("Politique de contrôle d'accès"); // {{titre}}
    expect(joined).toContain("26/06/2026");        // {{date}} fr-FR
  });

  it("remplace une variable manquante par [À COMPLÉTER : nom]", () => {
    const out = generateDocument(dt, { raison_sociale: "Acme SAS" }, today);
    const joined = out.map((s) => s.body).join("\n");
    expect(joined).toContain("[À COMPLÉTER : perimetre]");
    expect(joined).toContain("[À COMPLÉTER : rssi]");
  });

  it("joint les valeurs de type liste avec des virgules", () => {
    const pssi: DocumentType = { id: "gov-pssi", domainId: "d01", title: "PSSI", type: "politique", articleRef: "art. 21.2.a", mandatory: true };
    const intake: Intake = { raison_sociale: "Acme", mesures: ["MFA", "Sauvegardes"] };
    const joined = generateDocument(pssi, intake, today).map((s) => s.body).join("\n");
    expect(joined).toContain("MFA, Sauvegardes");
  });

  it("conserve le bandeau SAMPLE et ne contient aucun verdict 'conforme'", () => {
    const joined = generateDocument(dt, { raison_sociale: "Acme" }, today).map((s) => s.body).join("\n");
    expect(joined).toContain("⚠ SAMPLE");
    expect(joined.toLowerCase()).not.toContain("conforme");
  });

  it("est déterministe pour la même entrée", () => {
    const a = generateDocument(dt, { raison_sociale: "Acme" }, today);
    const b = generateDocument(dt, { raison_sociale: "Acme" }, today);
    expect(a).toEqual(b);
  });

  it("ne laisse jamais l'intake écraser les métadonnées du document", () => {
    const out = generateDocument(dt, { titre: "PIRATÉ", article: "FAUX", raison_sociale: "Acme" }, today);
    const joined = out.map((s) => s.heading + " " + s.body).join("\n");
    expect(joined).toContain("Politique de contrôle d'accès"); // {{titre}} = dt.title
    expect(joined).toContain("art. 21.2.j");                    // {{article}} = dt.articleRef
    expect(joined).not.toContain("PIRATÉ");
    expect(joined).not.toContain("FAUX");
  });

  it("rend les fournisseurs critiques dans le registre fournisseurs", () => {
    const supply: DocumentType = { id: "supply-registre", domainId: "d12", title: "Registre des fournisseurs critiques", type: "registre", articleRef: "art. 21.3", mandatory: true };
    const joined = generateDocument(supply, { raison_sociale: "Acme", fournisseurs: "OVH, AWS" }, today).map((s) => s.body).join("\n");
    expect(joined).toContain("OVH, AWS");
  });
});
