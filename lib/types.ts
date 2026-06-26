// Types du moteur de test. Le CONTENU est fourni en données (content/recyf),
// jamais en dur dans le code.

export interface EligibilityOption { value: string; label: string; }
export interface EligibilityQuestion {
  id: string;
  label: string;
  helpText?: string;
  type: "single";
  options: EligibilityOption[];
}
export type EligibilityAnswers = Record<string, string>; // questionId -> value

export interface RelatedDocument { id: string; title: string; }

export interface Objective {
  id: string;
  code: string;          // référence ReCyF affichée
  title: string;
  description: string;
  weight: number;        // pondération dans le score global
  relatedDocuments: RelatedDocument[];
  isSample: true;
}

export interface QuestionOption {
  value: string;
  label: string;
  completeness: number;  // 0..1 — contribution de cette réponse à la complétude
}
export interface Question {
  id: string;
  objectiveId: string;
  label: string;
  helpText?: string;
  type: "yesno" | "single" | "maturity";
  options: QuestionOption[];
  evidenceExpected?: string; // libellé de la preuve attendue (affiché, pas d'upload en P1)
  isSample: true;
}
export type Answers = Record<string, string>; // questionId -> option.value

export interface ObjectiveScore {
  objectiveId: string;
  code: string;
  title: string;
  completeness: number;  // 0..1
  weight: number;
}
export interface ActionItem {
  questionId: string;
  objectiveId: string;
  objectiveTitle: string;
  missing: string;        // ce qui manque (libellé de la question)
  criticality: number;    // = poids de l'objectif
  evidenceExpected?: string;
  relatedDocuments: RelatedDocument[];
}
export interface ScoreResult {
  global: number;                 // 0..100
  perObjective: ObjectiveScore[];
  actionItems: ActionItem[];
}

export type EligibilityStatus = "likely_subject" | "to_verify";
export interface EligibilityResult {
  status: EligibilityStatus;
  rationale: string;
}
