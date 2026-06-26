// ⚠ CONTENU D'EXEMPLE — À REMPLACER PAR LE CONTENU ReCyF VALIDÉ.
import type { EligibilityQuestion } from "@/lib/types";

export const eligibilityQuestions: EligibilityQuestion[] = [
  {
    id: "elig-sector",
    label: "Dans quel secteur votre organisation opère-t-elle principalement ?",
    type: "single",
    options: [
      { value: "energy", label: "Énergie" },
      { value: "health", label: "Santé" },
      { value: "digital", label: "Infrastructure numérique / fournisseur numérique" },
      { value: "transport", label: "Transport" },
      { value: "other", label: "Autre / non listé" },
    ],
  },
  {
    id: "elig-size",
    label: "Quelle est la taille de votre organisation ?",
    type: "single",
    options: [
      { value: "small", label: "Moins de 50 salariés (≤ 10 M€ de CA)" },
      { value: "medium", label: "50 à 249 salariés (≤ 50 M€ de CA)" },
      { value: "large", label: "250 salariés ou plus (> 50 M€ de CA)" },
    ],
  },
];
