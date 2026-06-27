// Types du produit v2 (générateur de documents). Séparés des types v1 (lib/types.ts).

export type DocType =
  | "politique" | "procedure" | "plan" | "registre" | "notification" | "formulaire";

export interface Domain {
  id: string;        // ex. "d01"
  order: number;     // 1..15
  title: string;
  articleRef: string;
}

export interface DocumentType {
  id: string;        // ex. "gov-pssi"
  domainId: string;  // -> Domain.id
  title: string;
  type: DocType;
  articleRef: string;
  mandatory: boolean;
}

export interface Section { heading: string; body: string; }
export type Template = Section[];

export interface IntakeFieldOption { value: string; label: string; }
export interface IntakeField {
  id: string;        // sert de variable {{id}} en génération
  label: string;
  kind: "text" | "textarea" | "select" | "checkbox-group";
  options?: IntakeFieldOption[];
  placeholder?: string;
  step: string;      // identifiant d'étape de l'intake
}
export type Intake = Record<string, string | string[]>;

export type DocStatus = "a_generer" | "brouillon" | "en_revue" | "valide";

export interface DocVersion { version: number; sections: Section[]; at: string; }
export interface GeneratedDocument {
  documentTypeId: string;
  sections: Section[];
  status: DocStatus;
  version: number;
  history: DocVersion[];
  updatedAt: string;
}

export interface Completeness {
  total: number;
  generated: number;   // status !== a_generer
  validated: number;   // status === valide
  missingMandatory: number;
  byDomain: { domainId: string; total: number; generated: number; validated: number }[];
}
