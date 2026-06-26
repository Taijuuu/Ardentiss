import { describe, it, expect } from "vitest";
import { computeScore, objectiveCompleteness } from "@/lib/scoring";
import type { Objective, Question, Answers } from "@/lib/types";

const objs: Objective[] = [
  { id: "A", code: "R1", title: "Obj A", description: "", weight: 2, relatedDocuments: [{ id: "D1", title: "Doc A" }], isSample: true },
  { id: "B", code: "R2", title: "Obj B", description: "", weight: 1, relatedDocuments: [{ id: "D2", title: "Doc B" }], isSample: true },
];
const qs: Question[] = [
  { id: "qa1", objectiveId: "A", type: "yesno", label: "A1", options: [{ value: "yes", label: "Oui", completeness: 1 }, { value: "no", label: "Non", completeness: 0 }], isSample: true },
  { id: "qa2", objectiveId: "A", type: "yesno", label: "A2", options: [{ value: "yes", label: "Oui", completeness: 1 }, { value: "no", label: "Non", completeness: 0 }], isSample: true },
  { id: "qb1", objectiveId: "B", type: "yesno", label: "B1", options: [{ value: "yes", label: "Oui", completeness: 1 }, { value: "no", label: "Non", completeness: 0 }], isSample: true },
];

describe("objectiveCompleteness", () => {
  it("moyenne la complétude des réponses; non répondu compte 0", () => {
    const answers: Answers = { qa1: "yes", qa2: "no" }; // 1 et 0 -> 0.5
    expect(objectiveCompleteness("A", qs, answers)).toBeCloseTo(0.5);
  });
  it("compte 0 pour un objectif sans aucune réponse", () => {
    expect(objectiveCompleteness("A", qs, {})).toBe(0);
  });
  it("dégradé sûr : valeur inconnue (stale answer) compte 0 comme un manquement", () => {
    const answers: Answers = { qa1: "bogus", qa2: "yes" }; // "bogus" non reconnu -> 0, "yes" reconnu -> 1 => (0+1)/2 = 0.5
    expect(objectiveCompleteness("A", qs, answers)).toBeCloseTo(0.5);
  });
});

describe("computeScore", () => {
  it("calcule un score global pondéré sur 0..100", () => {
    const answers: Answers = { qa1: "yes", qa2: "yes", qb1: "no" }; // A=1 (w2), B=0 (w1) -> (2*1+1*0)/3 = .666 -> 67
    const res = computeScore(objs, qs, answers);
    expect(res.global).toBe(67);
    expect(res.perObjective.find((o) => o.objectiveId === "A")!.completeness).toBeCloseTo(1);
    expect(res.perObjective.find((o) => o.objectiveId === "B")!.completeness).toBeCloseTo(0);
  });

  it("génère un actionItem par question non pleinement satisfaite, trié par criticité décroissante", () => {
    const answers: Answers = { qa1: "yes", qa2: "no", qb1: "no" };
    const res = computeScore(objs, qs, answers);
    const ids = res.actionItems.map((a) => a.questionId);
    expect(ids).toContain("qa2"); // complétude 0
    expect(ids).toContain("qb1");
    expect(ids).not.toContain("qa1"); // complétude 1 -> satisfait
    // qa2 (criticité 2) avant qb1 (criticité 1)
    expect(res.actionItems[0].criticality).toBeGreaterThanOrEqual(res.actionItems[1].criticality);
    expect(res.actionItems.find((a) => a.questionId === "qa2")!.relatedDocuments[0].title).toBe("Doc A");
  });

  it("ne contient jamais le mot 'conforme' dans la sortie", () => {
    const res = computeScore(objs, qs, { qa1: "yes" });
    expect(JSON.stringify(res).toLowerCase()).not.toContain("conforme");
  });

  it("dégradé sûr : valeur inconnue ne cause pas de crash et figure dans actionItems", () => {
    const answers: Answers = { qa1: "bogus", qa2: "no", qb1: "no" };
    // qa1 a une valeur inconnue -> null -> 0 (complétude) -> actionItem
    const res = computeScore(objs, qs, answers);
    expect(res).toBeDefined();
    expect(res.actionItems.some((a) => a.questionId === "qa1")).toBe(true);
    expect(res.actionItems.some((a) => a.questionId === "qa2")).toBe(true);
    expect(res.actionItems.some((a) => a.questionId === "qb1")).toBe(true);
  });

  it("ne crash pas avec question orpheline (objectif absent)", () => {
    const orphanQ: Question = {
      id: "qorphan",
      objectiveId: "MISSING",
      type: "yesno",
      label: "Orphan",
      options: [{ value: "yes", label: "Oui", completeness: 1 }],
      isSample: true,
    };
    const answers: Answers = { qorphan: "yes" };
    const res = computeScore(objs, [...qs, orphanQ], answers);
    expect(res).toBeDefined();
    expect(res.actionItems.some((a) => a.questionId === "qorphan")).toBe(false); // orpheline ignorée
  });
});
