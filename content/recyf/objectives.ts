// ⚠ CONTENU D'EXEMPLE — À REMPLACER PAR LE CONTENU ReCyF VALIDÉ.
import type { Objective } from "@/lib/types";

export const objectives: Objective[] = [
  {
    id: "OBJ-GOUV",
    code: "ReCyF-1",
    title: "Gouvernance & politique de sécurité",
    description: "Rôles, responsabilités et politique de sécurité des systèmes d'information formalisés et validés par la direction.",
    weight: 3,
    relatedDocuments: [{ id: "DOC-PSSI", title: "Politique de sécurité des SI (PSSI)" }],
    isSample: true,
  },
  {
    id: "OBJ-RISK",
    code: "ReCyF-2",
    title: "Gestion des risques",
    description: "Identification, évaluation et traitement des risques de cybersécurité, revus périodiquement.",
    weight: 3,
    relatedDocuments: [{ id: "DOC-RISK", title: "Registre d'analyse des risques" }],
    isSample: true,
  },
  {
    id: "OBJ-INC",
    code: "ReCyF-3",
    title: "Gestion des incidents",
    description: "Détection, traitement et journalisation des incidents de sécurité, avec procédure documentée.",
    weight: 2,
    relatedDocuments: [{ id: "DOC-INC", title: "Procédure de gestion des incidents" }],
    isSample: true,
  },
];
