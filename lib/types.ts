// Types v1 conservés : assujettissement (réutilisé dans l'intake v2).
export interface EligibilityOption { value: string; label: string; }
export interface EligibilityQuestion {
  id: string;
  label: string;
  helpText?: string;
  type: "single";
  options: EligibilityOption[];
}
export type EligibilityAnswers = Record<string, string>;
export type EligibilityStatus = "likely_subject" | "to_verify";
export interface EligibilityResult { status: EligibilityStatus; rationale: string; }
