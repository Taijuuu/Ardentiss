import type { DocumentType } from "@/lib/model";

export const documentTypes: DocumentType[] = [
  // d01 — Gouvernance & pilotage
  { id: "gov-pssi", domainId: "d01", title: "Politique de Sécurité des SI (PSSI)", type: "politique", articleRef: "art. 21.2.a", mandatory: true },
  { id: "gov-approbation", domainId: "d01", title: "Approbation des mesures par la direction", type: "formulaire", articleRef: "art. 20.1", mandatory: true },
  { id: "gov-roles", domainId: "d01", title: "Rôles & responsabilités (désignation RSSI / correspondant)", type: "politique", articleRef: "art. 20.1", mandatory: true },
  { id: "gov-formation", domainId: "d01", title: "Plan de formation & de sensibilisation", type: "plan", articleRef: "art. 21.2.g", mandatory: true },
  { id: "gov-revue-cr", domainId: "d01", title: "Compte-rendu de revue de direction", type: "formulaire", articleRef: "art. 21.2.f", mandatory: true },

  // d02 — Analyse & gestion des risques
  { id: "risk-methodologie", domainId: "d02", title: "Méthodologie d'évaluation des risques (EBIOS RM)", type: "procedure", articleRef: "art. 21.2.a", mandatory: true },
  { id: "risk-cartographie", domainId: "d02", title: "Cartographie / tableau d'évaluation des risques", type: "registre", articleRef: "art. 21.1", mandatory: true },
  { id: "risk-plan-traitement", domainId: "d02", title: "Plan de traitement des risques", type: "plan", articleRef: "art. 21.2.a", mandatory: true },
  { id: "risk-rapport", domainId: "d02", title: "Rapport d'évaluation et de traitement des risques", type: "formulaire", articleRef: "art. 21.3", mandatory: true },

  // d03 — Gestion des actifs
  { id: "asset-procedure", domainId: "d03", title: "Procédure de gestion des actifs", type: "procedure", articleRef: "art. 21.2.i", mandatory: true },
  { id: "asset-inventaire", domainId: "d03", title: "Inventaire des actifs / cartographie du SI", type: "registre", articleRef: "art. 21.2.i", mandatory: true },

  // d04 — Contrôle d'accès, identités & RH
  { id: "access-controle", domainId: "d04", title: "Politique de contrôle d'accès", type: "politique", articleRef: "art. 21.2.i", mandatory: true },
  { id: "access-authentification", domainId: "d04", title: "Politique d'authentification (MFA / authentification continue)", type: "politique", articleRef: "art. 21.2.j", mandatory: true },
  { id: "access-rh", domainId: "d04", title: "Politique de sécurité des ressources humaines", type: "politique", articleRef: "art. 21.2.i", mandatory: true },

  // d05 — Cyberhygiène & exploitation
  { id: "hygiene-ti", domainId: "d05", title: "Politique de sécurité des TI (cyberhygiène)", type: "politique", articleRef: "art. 21.2.g", mandatory: true },
  { id: "hygiene-changements", domainId: "d05", title: "Politique de gestion des changements", type: "politique", articleRef: "art. 21.2.g", mandatory: false },

  // d06 — Cryptographie
  { id: "crypto-chiffrement", domainId: "d06", title: "Politique d'utilisation du chiffrement / gestion des clés", type: "politique", articleRef: "art. 21.2.h", mandatory: true },

  // d07 — Communications sécurisées
  { id: "comm-transfert", domainId: "d07", title: "Politique de transfert des informations", type: "politique", articleRef: "art. 21.2.j", mandatory: true },
  { id: "comm-securisee", domainId: "d07", title: "Politique de communication sécurisée (voix / vidéo / texte + urgence)", type: "politique", articleRef: "art. 21.2.j", mandatory: true },

  // d08 — Développement, acquisition & maintenance
  { id: "dev-securise", domainId: "d08", title: "Politique de développement sécurisé (vulnérabilités & divulgation)", type: "politique", articleRef: "art. 21.2.e", mandatory: true },
  { id: "dev-exigences", domainId: "d08", title: "Spécification des exigences de sécurité pour les SI (acquisition)", type: "formulaire", articleRef: "art. 21.2.e", mandatory: true },

  // d09 — Gestion des incidents
  { id: "inc-procedure", domainId: "d09", title: "Procédure de gestion des incidents", type: "procedure", articleRef: "art. 21.2.b", mandatory: true },
  { id: "inc-journal", domainId: "d09", title: "Journal / registre des incidents", type: "registre", articleRef: "art. 21.2.b", mandatory: true },

  // d10 — Notification réglementaire
  { id: "notif-24h", domainId: "d10", title: "Modèle d'alerte précoce (24 h) au CSIRT / ANSSI", type: "notification", articleRef: "art. 23", mandatory: true },
  { id: "notif-72h", domainId: "d10", title: "Modèle de notification d'incident (72 h)", type: "notification", articleRef: "art. 23", mandatory: true },
  { id: "notif-intermediaire", domainId: "d10", title: "Modèle de rapport intermédiaire", type: "notification", articleRef: "art. 23", mandatory: true },
  { id: "notif-final", domainId: "d10", title: "Modèle de rapport final (1 mois)", type: "notification", articleRef: "art. 23", mandatory: true },
  { id: "notif-avancement", domainId: "d10", title: "Modèle de rapport d'avancement", type: "notification", articleRef: "art. 23", mandatory: true },
  { id: "notif-usagers", domainId: "d10", title: "Modèle de notification aux destinataires des services / usagers", type: "notification", articleRef: "art. 23", mandatory: true },

  // d11 — Continuité & gestion de crise
  { id: "bcp-pca", domainId: "d11", title: "Plan de Continuité d'Activité (PCA)", type: "plan", articleRef: "art. 21.2.c", mandatory: true },
  { id: "bcp-pra", domainId: "d11", title: "Plan de Reprise d'Activité (PRA)", type: "plan", articleRef: "art. 21.2.c", mandatory: true },
  { id: "bcp-sauvegarde", domainId: "d11", title: "Politique de sauvegarde (+ tests de restauration)", type: "politique", articleRef: "art. 21.2.c", mandatory: true },
  { id: "bcp-crise", domainId: "d11", title: "Plan de gestion de crise", type: "plan", articleRef: "art. 21.2.c", mandatory: true },

  // d12 — Chaîne d'approvisionnement / fournisseurs
  { id: "supply-politique", domainId: "d12", title: "Politique de sécurité des fournisseurs / relations tiers", type: "politique", articleRef: "art. 21.2.d", mandatory: true },
  { id: "supply-clauses", domainId: "d12", title: "Clauses de sécurité contractuelles (fournisseurs & partenaires)", type: "formulaire", articleRef: "art. 21.2.d", mandatory: true },
  { id: "supply-registre", domainId: "d12", title: "Registre / cartographie des fournisseurs critiques", type: "registre", articleRef: "art. 21.3", mandatory: true },
  { id: "supply-nda", domainId: "d12", title: "Déclaration de confidentialité (NDA)", type: "formulaire", articleRef: "art. 21.2.d", mandatory: true },

  // d13 — Évaluation de l'efficacité & audit
  { id: "audit-methodologie", domainId: "d13", title: "Méthodologie de mesure (indicateurs)", type: "procedure", articleRef: "art. 21.2.f", mandatory: true },
  { id: "audit-rapport-mesure", domainId: "d13", title: "Rapport de mesure", type: "formulaire", articleRef: "art. 21.2.f", mandatory: true },
  { id: "audit-procedure", domainId: "d13", title: "Procédure d'audit interne", type: "procedure", articleRef: "art. 21.2.f", mandatory: true },
  { id: "audit-liste-controle", domainId: "d13", title: "Liste de contrôle d'audit interne", type: "formulaire", articleRef: "art. 21.2.f", mandatory: true },
  { id: "audit-rapport", domainId: "d13", title: "Rapport d'audit interne", type: "formulaire", articleRef: "art. 21.2.f", mandatory: true },
  { id: "audit-revue-direction", domainId: "d13", title: "Procédure de revue de direction", type: "procedure", articleRef: "art. 21.2.f", mandatory: true },

  // d14 — Actions correctives
  { id: "corr-procedure", domainId: "d14", title: "Procédure d'action corrective", type: "procedure", articleRef: "art. 21.4", mandatory: true },
  { id: "corr-formulaire", domainId: "d14", title: "Formulaire d'actions correctives", type: "formulaire", articleRef: "art. 21.4", mandatory: true },

  // d15 — Documents recommandés
  { id: "reco-classification", domainId: "d15", title: "Politique de classification des informations", type: "politique", articleRef: "Recommandé", mandatory: false },
  { id: "reco-mobiles", domainId: "d15", title: "Politique appareils mobiles / télétravail", type: "politique", articleRef: "Recommandé", mandatory: false },
  { id: "reco-byod", domainId: "d15", title: "Politique BYOD", type: "politique", articleRef: "Recommandé", mandatory: false },
  { id: "reco-elimination", domainId: "d15", title: "Politique d'élimination & de destruction des supports", type: "politique", articleRef: "Recommandé", mandatory: false },
  { id: "reco-zones", domainId: "d15", title: "Procédures de travail en zones sécurisées", type: "procedure", articleRef: "Recommandé", mandatory: false },
  { id: "reco-bureau-propre", domainId: "d15", title: "Politique du bureau propre / écran vide", type: "politique", articleRef: "Recommandé", mandatory: false },
  { id: "reco-secops", domainId: "d15", title: "Procédures de sécurité opérationnelle du service informatique", type: "procedure", articleRef: "Recommandé", mandatory: false },
];
