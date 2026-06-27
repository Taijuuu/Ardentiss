import type { IntakeField } from "@/lib/model";

export const intakeSteps = [
  { id: "identite", label: "Identité" },
  { id: "perimetre", label: "Périmètre" },
  { id: "contacts", label: "Contacts" },
  { id: "fournisseurs", label: "Fournisseurs" },
  { id: "mesures", label: "Mesures en place" },
] as const;

export const intakeFields: IntakeField[] = [
  { id: "raison_sociale", label: "Raison sociale", kind: "text", placeholder: "Acme Industrie SAS", step: "identite" },
  { id: "forme_juridique", label: "Forme juridique", kind: "text", placeholder: "SAS, SARL…", step: "identite" },
  { id: "secteur", label: "Secteur d'activité", kind: "select", step: "identite", options: [
    { value: "Énergie", label: "Énergie" },
    { value: "Santé", label: "Santé" },
    { value: "Infrastructure numérique", label: "Infrastructure numérique" },
    { value: "Transport", label: "Transport" },
    { value: "Autre", label: "Autre / non listé" },
  ] },
  { id: "taille", label: "Taille", kind: "select", step: "identite", options: [
    { value: "Moins de 50 salariés", label: "Moins de 50 salariés" },
    { value: "50 à 249 salariés", label: "50 à 249 salariés" },
    { value: "250 salariés ou plus", label: "250 salariés ou plus" },
  ] },
  { id: "perimetre", label: "Périmètre / système d'information concerné", kind: "textarea", placeholder: "Décrivez brièvement le SI couvert.", step: "perimetre" },
  { id: "rssi", label: "RSSI / correspondant sécurité", kind: "text", placeholder: "Nom du responsable", step: "contacts" },
  { id: "csirt", label: "CSIRT / point de contact ANSSI", kind: "text", placeholder: "CSIRT sectoriel ou ANSSI", step: "contacts" },
  { id: "fournisseurs", label: "Fournisseurs critiques", kind: "textarea", placeholder: "Listez vos fournisseurs critiques.", step: "fournisseurs" },
  { id: "mesures", label: "Mesures déjà en place", kind: "checkbox-group", step: "mesures", options: [
    { value: "MFA", label: "Authentification multifacteur (MFA)" },
    { value: "Sauvegardes", label: "Sauvegardes régulières" },
    { value: "Antivirus / EDR", label: "Antivirus / EDR" },
    { value: "Formation", label: "Sensibilisation du personnel" },
    { value: "Journalisation", label: "Journalisation des événements" },
    { value: "Plan de réponse incidents", label: "Plan de réponse aux incidents" },
  ] },
];
