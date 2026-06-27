import { describe, it, expect } from "vitest";
import { buildTemplate, overrides } from "@/content/templates";
import { documentTypes } from "@/content/catalogue";

const SAMPLE = "⚠ SAMPLE";

describe("buildTemplate", () => {
  it("renvoie ≥ 1 section pour chaque document du catalogue", () => {
    for (const dt of documentTypes) {
      expect(buildTemplate(dt).length).toBeGreaterThan(0);
    }
  });

  it("marque chaque modèle d'un bandeau SAMPLE", () => {
    for (const dt of documentTypes) {
      const joined = buildTemplate(dt).map((s) => s.heading + s.body).join("\n");
      expect(joined).toContain(SAMPLE);
    }
  });

  it("utilise l'override quand il existe (PSSI), sinon le squelette du type", () => {
    const pssi = documentTypes.find((d) => d.id === "gov-pssi")!;
    expect(buildTemplate(pssi)).toEqual(overrides["gov-pssi"]);
    const generic = documentTypes.find((d) => d.id === "reco-byod")!; // pas d'override
    expect(overrides["reco-byod"]).toBeUndefined();
    expect(buildTemplate(generic).length).toBeGreaterThan(0);
  });

  it("conserve les placeholders à fusionner (au moins {{article}} ou {{titre}})", () => {
    const dt = documentTypes.find((d) => d.id === "access-controle")!;
    const joined = buildTemplate(dt).map((s) => s.body).join("\n");
    expect(/\{\{\w+\}\}/.test(joined)).toBe(true);
  });
});
