import type { EligibilityAnswers, EligibilityResult } from "@/lib/types";

// Logique SAMPLE et INDICATIVE — à remplacer par les critères d'assujettissement
// réels (annexes NIS2). Ne constitue jamais un verdict légal.
const LISTED_SECTORS = new Set(["energy", "health", "digital", "transport"]);
const SUBJECT_SIZES = new Set(["medium", "large"]);

export function evaluateEligibility(answers: EligibilityAnswers): EligibilityResult {
  const sector = answers["elig-sector"];
  const size = answers["elig-size"];

  if (sector && size && LISTED_SECTORS.has(sector) && SUBJECT_SIZES.has(size)) {
    return {
      status: "likely_subject",
      rationale: "Secteur réglementé et taille au-dessus des seuils indicatifs : vous êtes probablement concerné par NIS2.",
    };
  }
  return {
    status: "to_verify",
    rationale: "Votre situation doit être vérifiée : secteur non listé, structure sous les seuils, ou réponses incomplètes. Ce statut est indicatif et ne remplace pas une analyse juridique.",
  };
}
