import { describe, it, expect } from "vitest";
import { domains, documentTypes } from "@/content/catalogue";

const ALLOWED: ReadonlyArray<string> = ["politique","procedure","plan","registre","notification","formulaire"];

describe("catalogue NIS2", () => {
  it("a exactement 15 domaines avec des ordres uniques 1..15", () => {
    expect(domains.length).toBe(15);
    const orders = domains.map((d) => d.order).sort((a, b) => a - b);
    expect(orders).toEqual(Array.from({ length: 15 }, (_, i) => i + 1));
  });

  it("a des id de domaines et de documents uniques", () => {
    expect(new Set(domains.map((d) => d.id)).size).toBe(domains.length);
    expect(new Set(documentTypes.map((d) => d.id)).size).toBe(documentTypes.length);
  });

  it("rattache chaque document à un domaine existant, type autorisé, refs non vides", () => {
    const ids = new Set(domains.map((d) => d.id));
    for (const dt of documentTypes) {
      expect(ids.has(dt.domainId)).toBe(true);
      expect(ALLOWED).toContain(dt.type);
      expect(dt.title.length).toBeGreaterThan(0);
      expect(dt.articleRef.length).toBeGreaterThan(0);
    }
  });

  it("couvre les 15 domaines (chacun ≥ 1 document) et contient ~52 documents", () => {
    for (const d of domains) {
      expect(documentTypes.some((dt) => dt.domainId === d.id)).toBe(true);
    }
    expect(documentTypes.length).toBeGreaterThanOrEqual(50);
  });

  it("inclut des documents emblématiques obligatoires", () => {
    const byId = new Map(documentTypes.map((d) => [d.id, d]));
    for (const id of ["gov-pssi", "inc-journal", "notif-72h", "bcp-pca"]) {
      expect(byId.get(id)?.mandatory).toBe(true);
    }
    // le domaine recommandé n'est pas obligatoire
    expect(documentTypes.filter((d) => d.domainId === "d15").every((d) => !d.mandatory)).toBe(true);
  });
});
