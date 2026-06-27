import type { Domain } from "@/lib/model";

export const domains: Domain[] = [
  { id: "d01", order: 1,  title: "Gouvernance & pilotage", articleRef: "art. 20" },
  { id: "d02", order: 2,  title: "Analyse & gestion des risques", articleRef: "art. 21.1, 21.2.a" },
  { id: "d03", order: 3,  title: "Gestion des actifs", articleRef: "art. 21.2.i" },
  { id: "d04", order: 4,  title: "Contrôle d'accès, identités & RH", articleRef: "art. 21.2.i, 21.2.j" },
  { id: "d05", order: 5,  title: "Cyberhygiène & sécurité de l'exploitation", articleRef: "art. 21.2.g" },
  { id: "d06", order: 6,  title: "Cryptographie", articleRef: "art. 21.2.h" },
  { id: "d07", order: 7,  title: "Communications sécurisées", articleRef: "art. 21.2.j" },
  { id: "d08", order: 8,  title: "Développement, acquisition & maintenance", articleRef: "art. 21.2.e" },
  { id: "d09", order: 9,  title: "Gestion des incidents", articleRef: "art. 21.2.b" },
  { id: "d10", order: 10, title: "Notification réglementaire", articleRef: "art. 23" },
  { id: "d11", order: 11, title: "Continuité & gestion de crise", articleRef: "art. 21.2.c" },
  { id: "d12", order: 12, title: "Chaîne d'approvisionnement / fournisseurs", articleRef: "art. 21.2.d, 21.3" },
  { id: "d13", order: 13, title: "Évaluation de l'efficacité & audit", articleRef: "art. 21.2.f" },
  { id: "d14", order: 14, title: "Actions correctives", articleRef: "art. 21.4" },
  { id: "d15", order: 15, title: "Documents recommandés", articleRef: "Recommandé (hors socle art. 21)" },
];
