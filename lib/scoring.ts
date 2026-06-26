import type { Objective, Question, Answers, ObjectiveScore, ActionItem, ScoreResult } from "@/lib/types";

// Une question est « satisfaite » quand la complétude de la réponse atteint ce seuil.
export const COMPLETENESS_THRESHOLD = 1;

function answeredCompleteness(q: Question, answers: Answers): number | null {
  const value = answers[q.id];
  if (value === undefined) return null;
  const opt = q.options.find((o) => o.value === value);
  // Valeur non reconnue (stale answer) → null (dégradé en 0 comme un manquement, pas de crash)
  return opt ? opt.completeness : null;
}

export function objectiveCompleteness(objectiveId: string, questions: Question[], answers: Answers): number {
  const qs = questions.filter((q) => q.objectiveId === objectiveId);
  if (qs.length === 0) return 0;
  // Non répondu compte 0 (le total des questions de l'objectif est le dénominateur).
  const sum = qs.reduce((acc, q) => acc + (answeredCompleteness(q, answers) ?? 0), 0);
  return sum / qs.length;
}

export function computeScore(objectives: Objective[], questions: Question[], answers: Answers): ScoreResult {
  const perObjective: ObjectiveScore[] = objectives.map((o) => ({
    objectiveId: o.id,
    code: o.code,
    title: o.title,
    completeness: objectiveCompleteness(o.id, questions, answers),
    weight: o.weight,
  }));

  const totalWeight = objectives.reduce((acc, o) => acc + o.weight, 0) || 1;
  const weighted = perObjective.reduce((acc, s) => acc + s.completeness * s.weight, 0);
  const global = Math.round((weighted / totalWeight) * 100);

  const byId = new Map(objectives.map((o) => [o.id, o]));
  const actionItems: ActionItem[] = [];
  for (const q of questions) {
    const c = answeredCompleteness(q, answers) ?? 0;
    if (c < COMPLETENESS_THRESHOLD) {
      const o = byId.get(q.objectiveId);
      if (!o) continue; // question orpheline (objectif absent) : ignorée, pas de crash
      actionItems.push({
        questionId: q.id,
        objectiveId: o.id,
        objectiveTitle: o.title,
        missing: q.label,
        criticality: o.weight,
        evidenceExpected: q.evidenceExpected,
        relatedDocuments: o.relatedDocuments,
      });
    }
  }
  actionItems.sort((a, b) => b.criticality - a.criticality);

  return { global, perObjective, actionItems };
}
