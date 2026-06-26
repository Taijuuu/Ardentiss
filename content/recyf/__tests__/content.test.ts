import { describe, it, expect } from "vitest";
import { objectives, questions, eligibilityQuestions } from "@/content/recyf";

describe("contenu ReCyF SAMPLE", () => {
  it("a au moins 3 objectifs, tous marqués SAMPLE avec un poids positif", () => {
    expect(objectives.length).toBeGreaterThanOrEqual(3);
    for (const o of objectives) {
      expect(o.isSample).toBe(true);
      expect(o.weight).toBeGreaterThan(0);
      expect(o.relatedDocuments.length).toBeGreaterThan(0);
    }
  });

  it("rattache chaque question à un objectif existant", () => {
    const ids = new Set(objectives.map((o) => o.id));
    for (const q of questions) {
      expect(ids.has(q.objectiveId)).toBe(true);
      expect(q.options.length).toBeGreaterThan(0);
      for (const opt of q.options) {
        expect(opt.completeness).toBeGreaterThanOrEqual(0);
        expect(opt.completeness).toBeLessThanOrEqual(1);
      }
    }
  });

  it("a au moins une question par objectif", () => {
    for (const o of objectives) {
      expect(questions.some((q) => q.objectiveId === o.id)).toBe(true);
    }
  });

  it("propose au moins une question d'assujettissement", () => {
    expect(eligibilityQuestions.length).toBeGreaterThan(0);
  });
});
