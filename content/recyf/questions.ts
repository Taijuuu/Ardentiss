// ⚠ CONTENU D'EXEMPLE — À REMPLACER PAR LE CONTENU ReCyF VALIDÉ.
import type { Question } from "@/lib/types";

const yesno = [
  { value: "yes", label: "Oui", completeness: 1 },
  { value: "partial", label: "Partiellement", completeness: 0.5 },
  { value: "no", label: "Non", completeness: 0 },
];

const maturity = [
  { value: "0", label: "0 — Inexistant", completeness: 0 },
  { value: "1", label: "1 — Initial", completeness: 0.25 },
  { value: "2", label: "2 — Défini", completeness: 0.5 },
  { value: "3", label: "3 — Maîtrisé", completeness: 0.75 },
  { value: "4", label: "4 — Optimisé", completeness: 1 },
];

export const questions: Question[] = [
  {
    id: "Q-GOUV-1", objectiveId: "OBJ-GOUV", type: "yesno",
    label: "Une politique de sécurité des SI est-elle formalisée et validée par la direction ?",
    options: yesno, evidenceExpected: "PSSI signée et datée", isSample: true,
  },
  {
    id: "Q-GOUV-2", objectiveId: "OBJ-GOUV", type: "yesno",
    label: "Les rôles et responsabilités de sécurité sont-ils attribués nominativement ?",
    options: yesno, evidenceExpected: "Matrice RACI sécurité", isSample: true,
  },
  {
    id: "Q-RISK-1", objectiveId: "OBJ-RISK", type: "maturity",
    label: "Quel est le niveau de maturité de votre analyse de risques ?",
    options: maturity, evidenceExpected: "Registre des risques à jour", isSample: true,
  },
  {
    id: "Q-RISK-2", objectiveId: "OBJ-RISK", type: "yesno",
    label: "Les risques sont-ils revus au moins une fois par an ?",
    options: yesno, evidenceExpected: "Compte-rendu de revue de risques", isSample: true,
  },
  {
    id: "Q-INC-1", objectiveId: "OBJ-INC", type: "yesno",
    label: "Disposez-vous d'une procédure documentée de gestion des incidents ?",
    options: yesno, evidenceExpected: "Procédure de gestion des incidents", isSample: true,
  },
  {
    id: "Q-INC-2", objectiveId: "OBJ-INC", type: "maturity",
    label: "Quel est le niveau de maturité de votre journalisation des incidents ?",
    options: maturity, evidenceExpected: "Journal des incidents", isSample: true,
  },
];
