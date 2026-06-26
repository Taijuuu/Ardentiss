// ⚠ CONTENU D'EXEMPLE — agrégation du contenu ReCyF SAMPLE.
export { eligibilityQuestions } from "./eligibility";
export { objectives } from "./objectives";
export { questions } from "./questions";

import { eligibilityQuestions } from "./eligibility";
import { objectives } from "./objectives";
import { questions } from "./questions";

export const recyfContent = {
  eligibilityQuestions,
  objectives,
  questions,
  isSample: true as const,
};
