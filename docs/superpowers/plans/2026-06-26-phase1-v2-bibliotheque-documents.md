# Phase 1 v2 — Bibliothèque de documents NIS2 + génération — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Transformer ardentis-app en générateur de documents NIS2 rangés par domaine : catalogue complet (données), intake, génération déterministe modèle+intake, bibliothèque par domaine avec statuts/complétude, éditeur/versions, export PDF+DOCX — 100 % client-side, sans IA ni backend.

**Architecture:** Next.js 14 App Router + TS + Tailwind (existant). Catalogue et modèles = données (`content/`). Génération = fonction pure (TDD). État (intake + documents + versions + statuts) en `localStorage` via un store client. Export client : PDF (react-pdf existant) + DOCX (`docx`). Aucune route API.

**Tech Stack:** Next.js 14.2, React 18.3, TypeScript 5.5, Tailwind 3.4, Vitest, @react-pdf/renderer (existant), **docx** (nouveau).

## Global Constraints

- **Versions** : Next 14.2.x, React 18.3.x, Tailwind 3.4.x, TS 5.5.x (existant, ne pas changer).
- **Nouvelle dépendance autorisée : `docx` (^8)** uniquement. Aucune autre.
- **Catalogue (§3 spec) exact** : implémenter tous les documents énumérés (~52). Décompte figé par test, jamais par constante en dur.
- **Ne jamais inventer de contenu réglementaire** : corps de modèles = squelettes structurels + placeholders `{{var}}`, chaque section/modèle porte un marqueur `⚠ SAMPLE — à remplacer`.
- **Aucun verdict de conformité** : vocabulaire « complétude »/« brouillon à valider ». La chaîne « conforme » ne doit jamais apparaître comme verdict dans la sortie de génération (un test l'assure). Disclaimers + référence article NIS2 sur chaque document.
- **Marque jamais en dur** → `siteConfig`. **Aucune PII dans l'URL** ; persistance locale.
- **Design sobre** : tokens ink/cloud/brand/positive/warn, Source Serif 4 + Inter. Zéro violet/glow. Réutiliser `.btn-primary/.btn-secondary/.card/.eyebrow/.container-page`, `Stepper`, `Disclaimer`.

---

## Task 1: Types du modèle + catalogue (15 domaines, ~52 documents) — données

**Files:**
- Create: `lib/model.ts`
- Create: `content/catalogue/domains.ts`
- Create: `content/catalogue/documentTypes.ts`
- Create: `content/catalogue/index.ts`
- Test: `content/catalogue/__tests__/catalogue.test.ts`

**Interfaces:**
- Produces:
  - Types (`lib/model.ts`) : `DocType`, `Domain`, `DocumentType`, `Section`, `Template`, `IntakeField`, `Intake`, `DocStatus`, `DocVersion`, `GeneratedDocument`, `Completeness`.
  - `domains: Domain[]` (15), `documentTypes: DocumentType[]` (~52), réexportés depuis `content/catalogue`.

- [ ] **Step 1: `lib/model.ts` (tous les types v2)**

```ts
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
```

- [ ] **Step 2: écrire le test d'intégrité `content/catalogue/__tests__/catalogue.test.ts`**

```ts
import { describe, it, expect } from "vitest";
import { domains, documentTypes } from "@/content/catalogue";

const ALLOWED: ReadonlyArray<string> = ["politique","procedure","plan","registre","notification","formulaire"];

describe("catalogue NIS2", () => {
  it("a exactement 15 domaines avec des ordres uniques 1..15", () => {
    expect(domains.length).toBe(15);
    const orders = domains.map((d) => d.order).sort((a, b) => a - b);
    expect(orders).toEqual(Array.from({ length: 15 }, (_, i) => i + 1));
  });

  it("a des id de domaines et de documents uniques", () => {
    expect(new Set(domains.map((d) => d.id)).size).toBe(domains.length);
    expect(new Set(documentTypes.map((d) => d.id)).size).toBe(documentTypes.length);
  });

  it("rattache chaque document à un domaine existant, type autorisé, refs non vides", () => {
    const ids = new Set(domains.map((d) => d.id));
    for (const dt of documentTypes) {
      expect(ids.has(dt.domainId)).toBe(true);
      expect(ALLOWED).toContain(dt.type);
      expect(dt.title.length).toBeGreaterThan(0);
      expect(dt.articleRef.length).toBeGreaterThan(0);
    }
  });

  it("couvre les 15 domaines (chacun ≥ 1 document) et contient ~52 documents", () => {
    for (const d of domains) {
      expect(documentTypes.some((dt) => dt.domainId === d.id)).toBe(true);
    }
    expect(documentTypes.length).toBeGreaterThanOrEqual(50);
  });

  it("inclut des documents emblématiques obligatoires", () => {
    const byId = new Map(documentTypes.map((d) => [d.id, d]));
    for (const id of ["gov-pssi", "inc-journal", "notif-72h", "bcp-pca"]) {
      expect(byId.get(id)?.mandatory).toBe(true);
    }
    // le domaine recommandé n'est pas obligatoire
    expect(documentTypes.filter((d) => d.domainId === "d15").every((d) => !d.mandatory)).toBe(true);
  });
});
```

- [ ] **Step 3: run test (échec attendu)** — `npm test -- catalogue` → FAIL (modules introuvables).

- [ ] **Step 4: `content/catalogue/domains.ts`**

```ts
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
```

- [ ] **Step 5: `content/catalogue/documentTypes.ts`** (catalogue complet — transcrire exactement)

```ts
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
```

- [ ] **Step 6: `content/catalogue/index.ts`**

```ts
export { domains } from "./domains";
export { documentTypes } from "./documentTypes";
```

- [ ] **Step 7: run test (succès attendu)** — `npm test -- catalogue` → 5 tests PASS.

- [ ] **Step 8: Commit**

```bash
git add lib/model.ts content/catalogue
git commit -m "feat: types modèle v2 + catalogue NIS2 complet (15 domaines, ~52 documents)"
```

---

## Task 2: Modèles SAMPLE (squelettes par type + overrides + buildTemplate)

**Files:**
- Create: `content/templates/skeletons.ts`
- Create: `content/templates/overrides.ts`
- Create: `content/templates/buildTemplate.ts`
- Create: `content/templates/index.ts`
- Test: `content/templates/__tests__/templates.test.ts`

**Interfaces:**
- Consumes: `DocumentType`, `Section`, `Template`, `DocType` de `@/lib/model`.
- Produces: `buildTemplate(dt: DocumentType): Template` ; `skeletons: Record<DocType, Template>` ; `overrides: Record<string, Template>`.

- [ ] **Step 1: test `content/templates/__tests__/templates.test.ts`**

```ts
import { describe, it, expect } from "vitest";
import { buildTemplate, overrides } from "@/content/templates";
import { documentTypes } from "@/content/catalogue";

const SAMPLE = "⚠ SAMPLE";

describe("buildTemplate", () => {
  it("renvoie ≥ 1 section pour chaque document du catalogue", () => {
    for (const dt of documentTypes) {
      expect(buildTemplate(dt).length).toBeGreaterThan(0);
    }
  });

  it("marque chaque modèle d'un bandeau SAMPLE", () => {
    for (const dt of documentTypes) {
      const joined = buildTemplate(dt).map((s) => s.heading + s.body).join("\n");
      expect(joined).toContain(SAMPLE);
    }
  });

  it("utilise l'override quand il existe (PSSI), sinon le squelette du type", () => {
    const pssi = documentTypes.find((d) => d.id === "gov-pssi")!;
    expect(buildTemplate(pssi)).toEqual(overrides["gov-pssi"]);
    const generic = documentTypes.find((d) => d.id === "reco-byod")!; // pas d'override
    expect(overrides["reco-byod"]).toBeUndefined();
    expect(buildTemplate(generic).length).toBeGreaterThan(0);
  });

  it("conserve les placeholders à fusionner (au moins {{article}} ou {{titre}})", () => {
    const dt = documentTypes.find((d) => d.id === "access-controle")!;
    const joined = buildTemplate(dt).map((s) => s.body).join("\n");
    expect(/\{\{\w+\}\}/.test(joined)).toBe(true);
  });
});
```

- [ ] **Step 2: run test (échec attendu)** — `npm test -- templates` → FAIL.

- [ ] **Step 3: `content/templates/skeletons.ts`**

```ts
// ⚠ SAMPLE — squelettes structurels par type de document. Aucun contenu
// réglementaire dur : structure + placeholders à remplacer par le contenu validé.
import type { DocType, Template } from "@/lib/model";

const revision: { heading: string; body: string } = {
  heading: "Révision & approbation",
  body: "⚠ SAMPLE. Document « {{titre}} » établi pour {{raison_sociale}}. Approuvé par la direction le {{date}}. Révision au minimum annuelle. [À COMPLÉTER : visa / version]",
};

export const skeletons: Record<DocType, Template> = {
  politique: [
    { heading: "1. Objet", body: "⚠ SAMPLE — à remplacer. La présente politique « {{titre}} » définit les règles applicables au sein de {{raison_sociale}}. [À COMPLÉTER : objet précis]" },
    { heading: "2. Périmètre", body: "⚠ SAMPLE. Périmètre / système d'information concerné : {{perimetre}}." },
    { heading: "3. Référence réglementaire", body: "Exigence NIS2 : {{article}}. ⚠ SAMPLE — citer les références internes applicables." },
    { heading: "4. Rôles & responsabilités", body: "⚠ SAMPLE. Responsable sécurité : {{rssi}}. [À COMPLÉTER : autres rôles]" },
    { heading: "5. Règles", body: "⚠ SAMPLE — à remplacer par les règles validées par votre RSSI / juriste. [À COMPLÉTER]" },
    revision,
  ],
  procedure: [
    { heading: "1. Objet", body: "⚠ SAMPLE. La procédure « {{titre}} » décrit les étapes opérationnelles applicables au sein de {{raison_sociale}}. [À COMPLÉTER]" },
    { heading: "2. Périmètre", body: "⚠ SAMPLE. Périmètre : {{perimetre}}." },
    { heading: "3. Référence réglementaire", body: "Exigence NIS2 : {{article}}." },
    { heading: "4. Déroulement", body: "⚠ SAMPLE — décrire les étapes. [À COMPLÉTER : étapes 1..n]" },
    { heading: "5. Rôles", body: "⚠ SAMPLE. Pilote : {{rssi}}. [À COMPLÉTER]" },
    { heading: "6. Enregistrements", body: "⚠ SAMPLE — preuves produites par la procédure. [À COMPLÉTER]" },
    revision,
  ],
  plan: [
    { heading: "1. Objet", body: "⚠ SAMPLE. Le plan « {{titre}} » formalise les dispositions de {{raison_sociale}}. [À COMPLÉTER]" },
    { heading: "2. Périmètre", body: "⚠ SAMPLE. Périmètre : {{perimetre}}." },
    { heading: "3. Référence réglementaire", body: "Exigence NIS2 : {{article}}." },
    { heading: "4. Objectifs & scénarios", body: "⚠ SAMPLE — objectifs (RTO/RPO le cas échéant) et scénarios. [À COMPLÉTER]" },
    { heading: "5. Dispositions & procédures", body: "⚠ SAMPLE. [À COMPLÉTER]" },
    { heading: "6. Tests & exercices", body: "⚠ SAMPLE — modalités de test. [À COMPLÉTER]" },
    revision,
  ],
  registre: [
    { heading: "1. Objet", body: "⚠ SAMPLE. Le registre « {{titre}} » est tenu par {{raison_sociale}}. [À COMPLÉTER]" },
    { heading: "2. Référence réglementaire", body: "Exigence NIS2 : {{article}}." },
    { heading: "3. Structure du registre", body: "⚠ SAMPLE — colonnes attendues : [À COMPLÉTER : identifiant, description, responsable, date, statut…]" },
    { heading: "4. Modalités de tenue", body: "⚠ SAMPLE. Responsable de la tenue : {{rssi}}. Fréquence de mise à jour : [À COMPLÉTER]" },
    revision,
  ],
  notification: [
    { heading: "1. Entité notifiante", body: "⚠ SAMPLE. Entité : {{raison_sociale}}. Contact : {{rssi}}. Destinataire : CSIRT / ANSSI {{csirt}}." },
    { heading: "2. Référence réglementaire", body: "Notification au titre de l'article {{article}} (cinétique NIS2)." },
    { heading: "3. Informations sur l'incident", body: "⚠ SAMPLE — à compléter au moment de l'incident. Date/heure de détection : [À COMPLÉTER]. Nature : [À COMPLÉTER]. Impact : [À COMPLÉTER]." },
    { heading: "4. Mesures prises", body: "⚠ SAMPLE. [À COMPLÉTER : mesures de confinement / remédiation]" },
    { heading: "5. Suites", body: "⚠ SAMPLE. [À COMPLÉTER : prochaines étapes / rapport attendu]" },
  ],
  formulaire: [
    { heading: "1. Objet", body: "⚠ SAMPLE. Le formulaire « {{titre}} » est utilisé par {{raison_sociale}}. [À COMPLÉTER]" },
    { heading: "2. Référence réglementaire", body: "Exigence NIS2 : {{article}}." },
    { heading: "3. Champs à renseigner", body: "⚠ SAMPLE — champs : [À COMPLÉTER : intitulé, valeur, responsable, date]" },
    { heading: "4. Validation", body: "⚠ SAMPLE. Validé par : {{rssi}}. Date : {{date}}." },
    revision,
  ],
};
```

- [ ] **Step 4: `content/templates/overrides.ts`** (3-4 modèles emblématiques)

```ts
// ⚠ SAMPLE — modèles emblématiques plus détaillés, à titre d'exemple. À remplacer
// par le contenu validé (PASSI / juriste). Aucune affirmation réglementaire dure.
import type { Template } from "@/lib/model";

export const overrides: Record<string, Template> = {
  "gov-pssi": [
    { heading: "1. Engagement de la direction", body: "⚠ SAMPLE. La direction de {{raison_sociale}} s'engage à protéger son système d'information. [À COMPLÉTER : déclaration signée]" },
    { heading: "2. Objet & périmètre", body: "⚠ SAMPLE. Périmètre : {{perimetre}}. Secteur : {{secteur}}." },
    { heading: "3. Référence réglementaire", body: "Politique établie au titre de l'article {{article}} de la directive NIS2." },
    { heading: "4. Organisation de la sécurité", body: "⚠ SAMPLE. RSSI / correspondant : {{rssi}}. [À COMPLÉTER : comité, instances]" },
    { heading: "5. Principes de sécurité", body: "⚠ SAMPLE — à remplacer par les principes validés. [À COMPLÉTER]" },
    { heading: "6. Mesures déjà en place", body: "⚠ SAMPLE. Déclarées à l'intake : {{mesures}}." },
    { heading: "7. Révision", body: "⚠ SAMPLE. Approuvée le {{date}}. Révision annuelle." },
  ],
  "inc-journal": [
    { heading: "1. Objet", body: "⚠ SAMPLE. Journal des incidents de sécurité de {{raison_sociale}}." },
    { heading: "2. Référence réglementaire", body: "Tenu au titre de l'article {{article}}." },
    { heading: "3. Colonnes du journal", body: "⚠ SAMPLE — colonnes : identifiant, date de détection, source, description, classification, impact, mesures, statut, date de clôture. [À COMPLÉTER]" },
    { heading: "4. Responsable", body: "⚠ SAMPLE. Tenu par : {{rssi}}." },
  ],
  "notif-72h": [
    { heading: "1. Entité notifiante", body: "⚠ SAMPLE. {{raison_sociale}} — contact {{rssi}}. Destinataire : CSIRT / ANSSI {{csirt}}." },
    { heading: "2. Cadre", body: "Notification d'incident à 72 h au titre de l'article {{article}}." },
    { heading: "3. Évaluation initiale", body: "⚠ SAMPLE — à compléter lors de l'incident : gravité, type de menace, indicateurs de compromission, impact transfrontalier éventuel. [À COMPLÉTER]" },
    { heading: "4. Mesures d'atténuation", body: "⚠ SAMPLE. [À COMPLÉTER]" },
  ],
  "bcp-sauvegarde": [
    { heading: "1. Objet", body: "⚠ SAMPLE. Politique de sauvegarde et de restauration de {{raison_sociale}}." },
    { heading: "2. Périmètre", body: "⚠ SAMPLE. {{perimetre}}." },
    { heading: "3. Référence réglementaire", body: "Exigence NIS2 : {{article}}." },
    { heading: "4. Règles de sauvegarde", body: "⚠ SAMPLE — fréquence, rétention, externalisation, chiffrement. [À COMPLÉTER]" },
    { heading: "5. Tests de restauration", body: "⚠ SAMPLE — fréquence et modalités des tests de restauration. [À COMPLÉTER]" },
    { heading: "6. Révision", body: "⚠ SAMPLE. Approuvée le {{date}}. Responsable : {{rssi}}." },
  ],
};
```

- [ ] **Step 5: `content/templates/buildTemplate.ts`**

```ts
import type { DocumentType, Template } from "@/lib/model";
import { skeletons } from "./skeletons";
import { overrides } from "./overrides";

export function buildTemplate(dt: DocumentType): Template {
  const override = overrides[dt.id];
  if (override) return override;
  return skeletons[dt.type];
}
```

- [ ] **Step 6: `content/templates/index.ts`**

```ts
export { buildTemplate } from "./buildTemplate";
export { skeletons } from "./skeletons";
export { overrides } from "./overrides";
```

- [ ] **Step 7: run test (succès attendu)** — `npm test -- templates` → 4 tests PASS.

- [ ] **Step 8: Commit**

```bash
git add content/templates
git commit -m "feat: modèles SAMPLE (squelettes par type + overrides emblématiques) + buildTemplate"
```

---

## Task 3: Intake schema + moteur de génération (TDD)

**Files:**
- Create: `lib/intakeSchema.ts`
- Create: `lib/generate.ts`
- Test: `lib/__tests__/generate.test.ts`

**Interfaces:**
- Consumes: `DocumentType`, `Section`, `Intake`, `IntakeField` de `@/lib/model` ; `buildTemplate`.
- Produces:
  - `intakeFields: IntakeField[]` ; `intakeSteps: { id: string; label: string }[]`.
  - `generateDocument(dt: DocumentType, intake: Intake, today?: Date): Section[]`.

- [ ] **Step 1: test `lib/__tests__/generate.test.ts`**

```ts
import { describe, it, expect } from "vitest";
import { generateDocument } from "@/lib/generate";
import type { DocumentType, Intake } from "@/lib/model";

const dt: DocumentType = { id: "access-controle", domainId: "d04", title: "Politique de contrôle d'accès", type: "politique", articleRef: "art. 21.2.j", mandatory: true };
const today = new Date("2026-06-26T10:00:00Z");

describe("generateDocument", () => {
  it("remplit les variables depuis l'intake et les méta du document", () => {
    const intake: Intake = { raison_sociale: "Acme SAS", perimetre: "SI de production", rssi: "J. Martin" };
    const out = generateDocument(dt, intake, today);
    const joined = out.map((s) => s.heading + " " + s.body).join("\n");
    expect(joined).toContain("Acme SAS");
    expect(joined).toContain("SI de production");
    expect(joined).toContain("J. Martin");
    expect(joined).toContain("art. 21.2.j");      // {{article}}
    expect(joined).toContain("Politique de contrôle d'accès"); // {{titre}}
    expect(joined).toContain("26/06/2026");        // {{date}} fr-FR
  });

  it("remplace une variable manquante par [À COMPLÉTER : nom]", () => {
    const out = generateDocument(dt, { raison_sociale: "Acme SAS" }, today);
    const joined = out.map((s) => s.body).join("\n");
    expect(joined).toContain("[À COMPLÉTER : perimetre]");
    expect(joined).toContain("[À COMPLÉTER : rssi]");
  });

  it("joint les valeurs de type liste avec des virgules", () => {
    const pssi: DocumentType = { id: "gov-pssi", domainId: "d01", title: "PSSI", type: "politique", articleRef: "art. 21.2.a", mandatory: true };
    const intake: Intake = { raison_sociale: "Acme", mesures: ["MFA", "Sauvegardes"] };
    const joined = generateDocument(pssi, intake, today).map((s) => s.body).join("\n");
    expect(joined).toContain("MFA, Sauvegardes");
  });

  it("conserve le bandeau SAMPLE et ne contient aucun verdict 'conforme'", () => {
    const joined = generateDocument(dt, { raison_sociale: "Acme" }, today).map((s) => s.body).join("\n");
    expect(joined).toContain("⚠ SAMPLE");
    expect(joined.toLowerCase()).not.toContain("conforme");
  });

  it("est déterministe pour la même entrée", () => {
    const a = generateDocument(dt, { raison_sociale: "Acme" }, today);
    const b = generateDocument(dt, { raison_sociale: "Acme" }, today);
    expect(a).toEqual(b);
  });
});
```

- [ ] **Step 2: run test (échec attendu)** — `npm test -- generate` → FAIL.

- [ ] **Step 3: `lib/intakeSchema.ts`**

```ts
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
```

- [ ] **Step 4: `lib/generate.ts`**

```ts
import type { DocumentType, Intake, Section } from "@/lib/model";
import { buildTemplate } from "@/content/templates";

function buildValues(dt: DocumentType, intake: Intake, today: Date): Record<string, string> {
  const meta: Record<string, string> = {
    titre: dt.title,
    article: dt.articleRef,
    date: today.toLocaleDateString("fr-FR"),
  };
  const fromIntake: Record<string, string> = {};
  for (const [k, v] of Object.entries(intake)) {
    const joined = Array.isArray(v) ? v.join(", ") : v;
    if (joined && joined.trim() !== "") fromIntake[k] = joined;
  }
  return { ...meta, ...fromIntake };
}

function fill(body: string, values: Record<string, string>): string {
  return body.replace(/\{\{(\w+)\}\}/g, (_, key) => {
    const v = values[key];
    return v !== undefined && v !== "" ? v : `[À COMPLÉTER : ${key}]`;
  });
}

export function generateDocument(dt: DocumentType, intake: Intake, today: Date = new Date()): Section[] {
  const values = buildValues(dt, intake, today);
  return buildTemplate(dt).map((s) => ({ heading: s.heading, body: fill(s.body, values) }));
}
```

- [ ] **Step 5: run test (succès attendu)** — `npm test -- generate` → 5 tests PASS.

- [ ] **Step 6: Commit**

```bash
git add lib/intakeSchema.ts lib/generate.ts lib/__tests__/generate.test.ts
git commit -m "feat: schéma d'intake + moteur de génération déterministe (fusion modèle+intake), TDD"
```

---

## Task 4: Store (localStorage) — documents, statuts, versions, complétude (TDD sur les helpers purs)

**Files:**
- Create: `lib/store.ts`
- Test: `lib/__tests__/store.test.ts`

**Interfaces:**
- Consumes: `GeneratedDocument`, `DocStatus`, `Section`, `DocumentType`, `Intake`, `Completeness`, `Domain` de `@/lib/model` ; `generateDocument`.
- Produces (helpers purs, testables) :
  - `createDocument(dt, intake, today?): GeneratedDocument`
  - `saveSections(doc, sections, at): GeneratedDocument`
  - `setStatus(doc, status): GeneratedDocument`
  - `computeCompleteness(domains, documentTypes, documents): Completeness`
  - Hook React `useStore()` (persistance `localStorage`, clé `ardentis-store-v2`).

- [ ] **Step 1: test `lib/__tests__/store.test.ts`**

```ts
import { describe, it, expect } from "vitest";
import { createDocument, saveSections, setStatus, computeCompleteness } from "@/lib/store";
import type { DocumentType, Domain, GeneratedDocument } from "@/lib/model";

const dt: DocumentType = { id: "gov-pssi", domainId: "d01", title: "PSSI", type: "politique", articleRef: "art. 21.2.a", mandatory: true };
const today = new Date("2026-06-26T10:00:00Z");

describe("createDocument", () => {
  it("crée un brouillon version 1 avec une entrée d'historique", () => {
    const doc = createDocument(dt, { raison_sociale: "Acme" }, today);
    expect(doc.documentTypeId).toBe("gov-pssi");
    expect(doc.status).toBe("brouillon");
    expect(doc.version).toBe(1);
    expect(doc.history).toHaveLength(1);
    expect(doc.sections.length).toBeGreaterThan(0);
  });
});

describe("saveSections", () => {
  it("incrémente la version et empile un snapshot d'historique", () => {
    const doc = createDocument(dt, { raison_sociale: "Acme" }, today);
    const edited = [{ heading: "1. Objet", body: "Texte édité" }];
    const next = saveSections(doc, edited, "2026-06-26T11:00:00Z");
    expect(next.version).toBe(2);
    expect(next.history).toHaveLength(2);
    expect(next.sections[0].body).toBe("Texte édité");
  });
});

describe("setStatus", () => {
  it("met à jour le statut sans toucher aux sections", () => {
    const doc = createDocument(dt, { raison_sociale: "Acme" }, today);
    expect(setStatus(doc, "valide").status).toBe("valide");
    expect(setStatus(doc, "valide").sections).toEqual(doc.sections);
  });
});

describe("computeCompleteness", () => {
  const domains: Domain[] = [
    { id: "d01", order: 1, title: "Gouvernance", articleRef: "art. 20" },
    { id: "d02", order: 2, title: "Risques", articleRef: "art. 21" },
  ];
  const types: DocumentType[] = [
    { id: "a", domainId: "d01", title: "A", type: "politique", articleRef: "x", mandatory: true },
    { id: "b", domainId: "d01", title: "B", type: "politique", articleRef: "x", mandatory: true },
    { id: "c", domainId: "d02", title: "C", type: "politique", articleRef: "x", mandatory: false },
  ];

  it("compte générés / validés / obligatoires manquants, et le détail par domaine", () => {
    const docs: Record<string, GeneratedDocument> = {
      a: { documentTypeId: "a", sections: [], status: "valide", version: 1, history: [], updatedAt: "" },
      b: { documentTypeId: "b", sections: [], status: "brouillon", version: 1, history: [], updatedAt: "" },
    };
    const c = computeCompleteness(domains, types, docs);
    expect(c.total).toBe(3);
    expect(c.generated).toBe(2);   // a, b
    expect(c.validated).toBe(1);   // a
    expect(c.missingMandatory).toBe(0); // a,b sont générés ; c n'est pas obligatoire
    const d01 = c.byDomain.find((x) => x.domainId === "d01")!;
    expect(d01).toMatchObject({ total: 2, generated: 2, validated: 1 });
  });

  it("compte un obligatoire non généré comme manquant", () => {
    const c = computeCompleteness(domains, types, {});
    expect(c.missingMandatory).toBe(2); // a et b obligatoires, non générés
  });
});
```

- [ ] **Step 2: run test (échec attendu)** — `npm test -- store` → FAIL.

- [ ] **Step 3: `lib/store.ts`**

```ts
"use client";
import { useEffect, useState } from "react";
import type { DocumentType, Domain, DocStatus, GeneratedDocument, Intake, Section, Completeness } from "@/lib/model";
import { generateDocument } from "@/lib/generate";

const KEY = "ardentis-store-v2";

// ---- helpers purs (testables) ----
export function createDocument(dt: DocumentType, intake: Intake, today: Date = new Date()): GeneratedDocument {
  const sections = generateDocument(dt, intake, today);
  const at = today.toISOString();
  return {
    documentTypeId: dt.id,
    sections,
    status: "brouillon",
    version: 1,
    history: [{ version: 1, sections, at }],
    updatedAt: at,
  };
}

export function saveSections(doc: GeneratedDocument, sections: Section[], at: string): GeneratedDocument {
  const version = doc.version + 1;
  return {
    ...doc,
    sections,
    version,
    history: [...doc.history, { version, sections, at }],
    updatedAt: at,
  };
}

export function setStatus(doc: GeneratedDocument, status: DocStatus): GeneratedDocument {
  return { ...doc, status };
}

export function computeCompleteness(
  domains: Domain[], documentTypes: DocumentType[], documents: Record<string, GeneratedDocument>,
): Completeness {
  const isGenerated = (id: string) => documents[id] && documents[id].status !== "a_generer";
  const isValidated = (id: string) => documents[id]?.status === "valide";
  const byDomain = domains.map((d) => {
    const dts = documentTypes.filter((t) => t.domainId === d.id);
    return {
      domainId: d.id,
      total: dts.length,
      generated: dts.filter((t) => isGenerated(t.id)).length,
      validated: dts.filter((t) => isValidated(t.id)).length,
    };
  });
  return {
    total: documentTypes.length,
    generated: documentTypes.filter((t) => isGenerated(t.id)).length,
    validated: documentTypes.filter((t) => isValidated(t.id)).length,
    missingMandatory: documentTypes.filter((t) => t.mandatory && !isGenerated(t.id)).length,
    byDomain,
  };
}

// ---- hook React persistant ----
interface StoreState { intake: Intake; documents: Record<string, GeneratedDocument>; }
const EMPTY: StoreState = { intake: {}, documents: {} };

export function useStore() {
  const [state, setState] = useState<StoreState>(EMPTY);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setState({ ...EMPTY, ...JSON.parse(raw) });
    } catch {}
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) localStorage.setItem(KEY, JSON.stringify(state));
  }, [state, hydrated]);

  return {
    hydrated,
    intake: state.intake,
    documents: state.documents,
    setIntake: (intake: Intake) => setState((s) => ({ ...s, intake })),
    upsertDocument: (doc: GeneratedDocument) =>
      setState((s) => ({ ...s, documents: { ...s.documents, [doc.documentTypeId]: doc } })),
    reset: () => setState(EMPTY),
  };
}
```

- [ ] **Step 4: run test (succès attendu)** — `npm test -- store` → tous PASS.

- [ ] **Step 5: Commit**

```bash
git add lib/store.ts lib/__tests__/store.test.ts
git commit -m "feat: store localStorage (documents, statuts, versions) + complétude, helpers en TDD"
```

---

## Task 5: Retrait du v1 + accueil reformulé + coquille de navigation

**Files:**
- Delete: `app/diagnostic/page.tsx`, `app/api/lead/route.ts`, `lib/scoring.ts`, `lib/downloadReport.ts`, `lib/useDiagnosticState.ts`, `lib/__tests__/scoring.test.ts`, `components/diagnostic/AssessmentStep.tsx`, `components/diagnostic/DiagnosticWizard.tsx`, `components/diagnostic/EligibilityStep.tsx`, `components/diagnostic/EmailCapture.tsx`, `components/diagnostic/ResultStep.tsx`, `components/diagnostic/ScoreGauge.tsx`, `components/pdf/ReportDocument.tsx`, `content/recyf/objectives.ts`, `content/recyf/questions.ts`, `content/recyf/index.ts`, `content/recyf/__tests__/content.test.ts`
- Keep: `components/diagnostic/Stepper.tsx`, `components/diagnostic/Disclaimer.tsx`, `lib/eligibility.ts`, `lib/__tests__/eligibility.test.ts`, `content/recyf/eligibility.ts`, `lib/siteConfig.ts`
- Modify: `lib/types.ts` (retirer les types score-only, garder les types eligibility), `app/page.tsx`
- Create: `components/Nav.tsx`

**Interfaces:**
- Consumes: `siteConfig`. Produces: accueil pointant vers `/intake` et `/bibliotheque` ; `<Nav />`.

- [ ] **Step 1: supprimer les fichiers v1 superseded**

```bash
git rm app/diagnostic/page.tsx app/api/lead/route.ts \
  lib/scoring.ts lib/downloadReport.ts lib/useDiagnosticState.ts lib/__tests__/scoring.test.ts \
  components/diagnostic/AssessmentStep.tsx components/diagnostic/DiagnosticWizard.tsx \
  components/diagnostic/EligibilityStep.tsx components/diagnostic/EmailCapture.tsx \
  components/diagnostic/ResultStep.tsx components/diagnostic/ScoreGauge.tsx \
  components/pdf/ReportDocument.tsx \
  content/recyf/objectives.ts content/recyf/questions.ts content/recyf/index.ts \
  content/recyf/__tests__/content.test.ts
```

- [ ] **Step 2: `lib/types.ts` — ne garder que les types eligibility**

Remplacer tout le contenu de `lib/types.ts` par (les types score-only sont retirés ; eligibility conservé pour l'intake) :
```ts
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
```

- [ ] **Step 3: `components/Nav.tsx`**

```tsx
import Link from "next/link";
import { siteConfig } from "@/lib/siteConfig";

export function Nav() {
  return (
    <header className="border-b border-cloud-200">
      <nav className="container-page flex items-center justify-between h-16">
        <Link href="/" className="font-display text-lg text-ink-900">{siteConfig.name}</Link>
        <div className="flex items-center gap-6 text-sm">
          <Link href="/intake" className="text-ink-600 hover:text-ink-900">Mon profil</Link>
          <Link href="/bibliotheque" className="btn-primary">Mes documents</Link>
        </div>
      </nav>
    </header>
  );
}
```

- [ ] **Step 4: `app/page.tsx` — accueil reformulé**

```tsx
import Link from "next/link";
import { siteConfig } from "@/lib/siteConfig";
import { Nav } from "@/components/Nav";

export default function Home() {
  return (
    <>
      <Nav />
      <main className="container-page py-24">
        <p className="eyebrow">{siteConfig.name} · Conformité NIS2</p>
        <h1 className="font-display text-4xl sm:text-5xl text-ink-900 mt-3 max-w-3xl">
          Générez tous vos documents NIS2, rangés par domaine
        </h1>
        <p className="mt-5 text-lg text-ink-600 max-w-2xl">
          Renseignez votre organisation une fois. {siteConfig.name} génère l'ensemble
          des politiques, procédures, plans et registres attendus par NIS2 — à relire,
          éditer, valider et télécharger. {siteConfig.name} ne certifie pas la conformité :
          les documents sont des brouillons à valider par un humain.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/intake" className="btn-primary">Renseigner mon organisation</Link>
          <Link href="/bibliotheque" className="btn-secondary">Voir les documents</Link>
        </div>
      </main>
    </>
  );
}
```

- [ ] **Step 5: vérifier build + tests**

Run: `npm run build` → succès (plus de route `/diagnostic` ni `/api/lead`).
Run: `npm test` → les suites restantes passent (catalogue, templates, generate, store, eligibility, smoke). Aucune référence cassée aux fichiers supprimés.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "refactor: retrait du flux test→score v1 + accueil reformulé (générateur de documents) + nav"
```

---

## Task 6: Intake (collecte) — `/intake`

**Files:**
- Create: `app/intake/page.tsx`
- Create: `components/intake/IntakeWizard.tsx`
- Create: `components/intake/IntakeField.tsx`

**Interfaces:**
- Consumes: `intakeFields`, `intakeSteps` de `@/lib/intakeSchema` ; `useStore` ; `Stepper`, `Disclaimer` ; `Intake`, `IntakeField` de `@/lib/model`.
- Produces: parcours `/intake` qui écrit `intake` dans le store et redirige vers `/bibliotheque`.

- [ ] **Step 1: `components/intake/IntakeField.tsx`**

```tsx
"use client";
import type { IntakeField as Field } from "@/lib/model";

export function IntakeFieldInput({
  field, value, onChange,
}: {
  field: Field;
  value: string | string[] | undefined;
  onChange: (id: string, value: string | string[]) => void;
}) {
  if (field.kind === "select") {
    return (
      <label className="block space-y-1.5">
        <span className="font-medium text-ink-900">{field.label}</span>
        <select
          value={(value as string) ?? ""}
          onChange={(e) => onChange(field.id, e.target.value)}
          className="w-full px-4 py-2.5 rounded-lg border border-cloud-300 bg-white focus:outline-none focus:border-brand-600"
        >
          <option value="">— Sélectionner —</option>
          {field.options!.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </label>
    );
  }
  if (field.kind === "checkbox-group") {
    const arr = Array.isArray(value) ? value : [];
    const toggle = (v: string) =>
      onChange(field.id, arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);
    return (
      <fieldset className="space-y-2">
        <legend className="font-medium text-ink-900">{field.label}</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {field.options!.map((o) => (
            <label key={o.value} className="flex items-center gap-2 text-sm text-ink-700">
              <input type="checkbox" checked={arr.includes(o.value)} onChange={() => toggle(o.value)} />
              {o.label}
            </label>
          ))}
        </div>
      </fieldset>
    );
  }
  if (field.kind === "textarea") {
    return (
      <label className="block space-y-1.5">
        <span className="font-medium text-ink-900">{field.label}</span>
        <textarea
          value={(value as string) ?? ""} rows={3} placeholder={field.placeholder}
          onChange={(e) => onChange(field.id, e.target.value)}
          className="w-full px-4 py-2.5 rounded-lg border border-cloud-300 focus:outline-none focus:border-brand-600"
        />
      </label>
    );
  }
  return (
    <label className="block space-y-1.5">
      <span className="font-medium text-ink-900">{field.label}</span>
      <input
        type="text" value={(value as string) ?? ""} placeholder={field.placeholder}
        onChange={(e) => onChange(field.id, e.target.value)}
        className="w-full px-4 py-2.5 rounded-lg border border-cloud-300 focus:outline-none focus:border-brand-600"
      />
    </label>
  );
}
```

- [ ] **Step 2: `components/intake/IntakeWizard.tsx`**

```tsx
"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { intakeFields, intakeSteps } from "@/lib/intakeSchema";
import { useStore } from "@/lib/store";
import { Stepper } from "@/components/diagnostic/Stepper";
import { Disclaimer } from "@/components/diagnostic/Disclaimer";
import { IntakeFieldInput } from "./IntakeField";
import type { Intake } from "@/lib/model";

export function IntakeWizard() {
  const store = useStore();
  const router = useRouter();
  const [stepIdx, setStepIdx] = useState(0);
  const [draft, setDraft] = useState<Intake>({});

  // hydrate the local draft once the store is ready
  const [seeded, setSeeded] = useState(false);
  if (store.hydrated && !seeded) {
    setDraft(store.intake);
    setSeeded(true);
  }
  if (!store.hydrated) return null;

  const step = intakeSteps[stepIdx];
  const fields = intakeFields.filter((f) => f.step === step.id);
  const onChange = (id: string, value: string | string[]) => setDraft((d) => ({ ...d, [id]: value }));
  const isLast = stepIdx === intakeSteps.length - 1;

  const finish = () => { store.setIntake(draft); router.push("/bibliotheque"); };

  return (
    <main className="container-page py-12 sm:py-16 max-w-2xl">
      <p className="eyebrow">Collecte · pré-remplit vos documents</p>
      <div className="mt-4 mb-8">
        <Stepper current={step.id as never} />
      </div>
      <h2 className="font-display text-2xl text-ink-900 mb-6">{step.label}</h2>

      <div className="space-y-5">
        {fields.map((f) => (
          <IntakeFieldInput key={f.id} field={f} value={draft[f.id]} onChange={onChange} />
        ))}
      </div>

      <div className="mt-8"><Disclaimer>Ces informations servent uniquement à pré-remplir vos documents. Aucune donnée n'est transmise hors de votre navigateur en Phase 1.</Disclaimer></div>

      <div className="mt-6 flex justify-between">
        <button type="button" className="btn-secondary" disabled={stepIdx === 0} onClick={() => setStepIdx((i) => i - 1)}>Retour</button>
        {isLast
          ? <button type="button" className="btn-primary" onClick={finish}>Enregistrer & voir mes documents</button>
          : <button type="button" className="btn-primary" onClick={() => setStepIdx((i) => i + 1)}>Continuer</button>}
      </div>
    </main>
  );
}
```

> **Note d'implémentation (obligatoire) :** le `Stepper` v1 a ses libellés
> d'étapes codés en dur (eligibility/assessment/result). Un simple cast
> afficherait donc de **mauvais libellés** pour l'intake. Il faut **rendre
> `Stepper` générique** : modifier `components/diagnostic/Stepper.tsx` pour
> accepter `steps: { id: string; label: string }[]` et `currentId: string`, puis
> l'appeler ici avec `steps={intakeSteps}` et `currentId={step.id}`. Garder le
> rendu sobre existant (pastilles numérotées, séparateurs). Remplacer dans
> `IntakeWizard` l'appel `<Stepper current={step.id as never} />` par
> `<Stepper steps={[...intakeSteps]} currentId={step.id} />`.

- [ ] **Step 3: `app/intake/page.tsx`**

```tsx
import { Nav } from "@/components/Nav";
import { IntakeWizard } from "@/components/intake/IntakeWizard";

export default function IntakePage() {
  return (<><Nav /><IntakeWizard /></>);
}
```

- [ ] **Step 4: vérifier**

Run: `npm run build` → OK. Preview : `/intake` affiche les 5 étapes, saisie persistée ; « Enregistrer » route vers `/bibliotheque` (page créée en Task 7 — si absente, 404 temporaire acceptable, sera comblée).

- [ ] **Step 5: Commit**

```bash
git add app/intake components/intake
git commit -m "feat: intake (collecte) /intake — pré-remplit les documents, persistance store"
```

---

## Task 7: Bibliothèque par domaine + complétude + « tout générer » — `/bibliotheque`

**Files:**
- Create: `app/bibliotheque/page.tsx`
- Create: `components/library/Library.tsx`
- Create: `components/library/CompletenessBar.tsx`
- Create: `components/library/DomainSection.tsx`
- Create: `lib/statusLabel.ts`

**Interfaces:**
- Consumes: `domains`, `documentTypes` ; `useStore` ; `computeCompleteness`, `createDocument` ; `DocStatus` ; `siteConfig`.
- Produces: `statusLabel(status): {label,className}` ; vue bibliothèque ; « Tout générer » (batch).

- [ ] **Step 1: `lib/statusLabel.ts`**

```ts
import type { DocStatus } from "@/lib/model";

export function statusLabel(status: DocStatus | undefined): { label: string; className: string } {
  switch (status) {
    case "brouillon": return { label: "Brouillon", className: "bg-warn-50 text-warn-700 border-warn-100" };
    case "en_revue": return { label: "En revue", className: "bg-brand-50 text-brand-700 border-brand-200" };
    case "valide": return { label: "Validé", className: "bg-positive-50 text-positive-700 border-positive-100" };
    default: return { label: "À générer", className: "bg-cloud-50 text-ink-600 border-cloud-200" };
  }
}
```

- [ ] **Step 2: `components/library/CompletenessBar.tsx`**

```tsx
import type { Completeness } from "@/lib/model";

export function CompletenessBar({ c }: { c: Completeness }) {
  const pct = c.total ? Math.round((c.validated / c.total) * 100) : 0;
  return (
    <div className="card p-6">
      <div className="flex flex-wrap gap-6 items-center justify-between">
        <div className="flex gap-6">
          <Stat n={c.generated} total={c.total} label="générés" />
          <Stat n={c.validated} total={c.total} label="validés" />
          <Stat n={c.missingMandatory} label="obligatoires manquants" tone={c.missingMandatory > 0 ? "warn" : "ok"} />
        </div>
        <div className="text-right">
          <p className="font-display text-2xl text-ink-900">{pct} %</p>
          <p className="text-sm text-ink-600">validés / total</p>
        </div>
      </div>
      <div className="mt-4 h-2 rounded-full bg-cloud-200 overflow-hidden">
        <div className="h-full bg-positive-600" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

function Stat({ n, total, label, tone }: { n: number; total?: number; label: string; tone?: "warn" | "ok" }) {
  const color = tone === "warn" ? "text-warn-600" : "text-ink-900";
  return (
    <div>
      <p className={`font-display text-xl ${color}`}>{n}{total !== undefined ? <span className="text-ink-600 text-base"> / {total}</span> : null}</p>
      <p className="text-sm text-ink-600">{label}</p>
    </div>
  );
}
```

- [ ] **Step 3: `components/library/DomainSection.tsx`**

```tsx
"use client";
import Link from "next/link";
import type { Domain, DocumentType, GeneratedDocument } from "@/lib/model";
import { statusLabel } from "@/lib/statusLabel";

export function DomainSection({
  domain, types, documents,
}: {
  domain: Domain;
  types: DocumentType[];
  documents: Record<string, GeneratedDocument>;
}) {
  return (
    <section className="space-y-3">
      <div>
        <p className="eyebrow">{domain.articleRef}</p>
        <h3 className="font-display text-xl text-ink-900">{domain.order}. {domain.title}</h3>
      </div>
      <ul className="grid gap-2">
        {types.map((dt) => {
          const st = statusLabel(documents[dt.id]?.status);
          return (
            <li key={dt.id}>
              <Link href={`/documents/${dt.id}`} className="card px-4 py-3 flex items-center justify-between hover:border-cloud-300">
                <span className="flex items-center gap-2">
                  <span className="text-ink-900">{dt.title}</span>
                  {!dt.mandatory && <span className="text-xs text-ink-600 border border-cloud-200 rounded px-1.5 py-0.5">recommandé</span>}
                  {dt.mandatory && <span className="text-xs text-brand-700 border border-brand-200 rounded px-1.5 py-0.5">obligatoire</span>}
                </span>
                <span className={`text-xs border rounded-full px-2.5 py-0.5 ${st.className}`}>{st.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
```

- [ ] **Step 4: `components/library/Library.tsx`**

```tsx
"use client";
import { useState } from "react";
import { domains, documentTypes } from "@/content/catalogue";
import { useStore } from "@/lib/store";
import { createDocument, computeCompleteness } from "@/lib/store";
import { CompletenessBar } from "./CompletenessBar";
import { DomainSection } from "./DomainSection";

export function Library() {
  const store = useStore();
  const [onlyMandatory, setOnlyMandatory] = useState(false);
  if (!store.hydrated) return null;

  const completeness = computeCompleteness(domains, documentTypes, store.documents);
  const visibleTypes = onlyMandatory ? documentTypes.filter((t) => t.mandatory) : documentTypes;

  const generateAll = () => {
    for (const dt of visibleTypes) {
      if (!store.documents[dt.id]) store.upsertDocument(createDocument(dt, store.intake));
    }
  };

  const ordered = [...domains].sort((a, b) => a.order - b.order);

  return (
    <main className="container-page py-12 max-w-4xl space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Bibliothèque NIS2</p>
          <h1 className="font-display text-3xl text-ink-900">Vos documents par domaine</h1>
        </div>
        <button type="button" className="btn-primary" onClick={generateAll}>Tout générer</button>
      </header>

      <CompletenessBar c={completeness} />

      <label className="flex items-center gap-2 text-sm text-ink-700">
        <input type="checkbox" checked={onlyMandatory} onChange={(e) => setOnlyMandatory(e.target.checked)} />
        Afficher uniquement les documents obligatoires
      </label>

      <div className="space-y-10">
        {ordered.map((d) => {
          const types = visibleTypes.filter((t) => t.domainId === d.id);
          if (types.length === 0) return null;
          return <DomainSection key={d.id} domain={d} types={types} documents={store.documents} />;
        })}
      </div>
    </main>
  );
}
```

- [ ] **Step 5: `app/bibliotheque/page.tsx`**

```tsx
import { Nav } from "@/components/Nav";
import { Library } from "@/components/library/Library";

export default function BibliothequePage() {
  return (<><Nav /><Library /></>);
}
```

- [ ] **Step 6: vérifier**

Run: `npm run build` → OK. Preview : `/bibliotheque` liste les 15 domaines et leurs documents avec badges + statut « À générer » ; « Tout générer » bascule les statuts en « Brouillon » et met à jour la complétude ; le filtre « obligatoires » fonctionne. (La page document `/documents/[id]` arrive en Task 8 ; le lien peut 404 temporairement.)

- [ ] **Step 7: Commit**

```bash
git add app/bibliotheque components/library lib/statusLabel.ts
git commit -m "feat: bibliothèque par domaine + complétude + tout générer + filtre obligatoires"
```

---

## Task 8: Page document — aperçu, éditeur, versions, statuts — `/documents/[id]`

**Files:**
- Create: `app/documents/[id]/page.tsx`
- Create: `components/document/DocumentView.tsx`
- Create: `components/document/SectionEditor.tsx`

**Interfaces:**
- Consumes: `documentTypes` ; `useStore` ; `createDocument`, `saveSections`, `setStatus` ; `Disclaimer` ; `siteConfig` ; `Section`, `DocStatus`.
- Produces: page document complète (génère / régénère / édite / versionne / valide). Le bouton d'export est ajouté en Task 9 (laisser un emplacement via prop optionnelle `onExport?` non utilisée ici).

- [ ] **Step 1: `components/document/SectionEditor.tsx`**

```tsx
"use client";
import type { Section } from "@/lib/model";

export function SectionEditor({
  sections, onChange,
}: {
  sections: Section[];
  onChange: (index: number, body: string) => void;
}) {
  return (
    <div className="space-y-5">
      {sections.map((s, i) => (
        <div key={i} className="space-y-1.5">
          <p className="font-medium text-ink-900">{s.heading}</p>
          <textarea
            value={s.body} rows={4}
            onChange={(e) => onChange(i, e.target.value)}
            className="w-full px-4 py-2.5 rounded-lg border border-cloud-300 focus:outline-none focus:border-brand-600 font-sans text-sm"
          />
        </div>
      ))}
    </div>
  );
}
```

- [ ] **Step 2: `components/document/DocumentView.tsx`**

```tsx
"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { documentTypes } from "@/content/catalogue";
import { useStore, createDocument, saveSections, setStatus } from "@/lib/store";
import { Disclaimer } from "@/components/diagnostic/Disclaimer";
import { SectionEditor } from "./SectionEditor";
import type { DocStatus, Section } from "@/lib/model";

const NEXT_STATUS: Record<string, DocStatus> = { brouillon: "en_revue", en_revue: "valide" };

export function DocumentView({ id }: { id: string }) {
  const store = useStore();
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<Section[] | null>(null);

  if (!store.hydrated) return null;
  const dt = documentTypes.find((d) => d.id === id);
  if (!dt) return <main className="container-page py-16"><p className="text-ink-600">Document inconnu. <button className="underline" onClick={() => router.push("/bibliotheque")}>Retour à la bibliothèque</button></p></main>;

  const doc = store.documents[id];

  const generate = () => store.upsertDocument(createDocument(dt, store.intake));
  const startEdit = () => { setDraft(doc!.sections.map((s) => ({ ...s }))); setEditing(true); };
  const editSection = (i: number, body: string) =>
    setDraft((d) => d ? d.map((s, idx) => (idx === i ? { ...s, body } : s)) : d);
  const save = () => { if (draft) store.upsertDocument(saveSections(doc!, draft, new Date().toISOString())); setEditing(false); };
  const advance = () => { const ns = NEXT_STATUS[doc!.status]; if (ns) store.upsertDocument(setStatus(doc!, ns)); };

  return (
    <main className="container-page py-12 max-w-3xl space-y-6">
      <button type="button" className="text-sm text-ink-600 hover:text-ink-900" onClick={() => router.push("/bibliotheque")}>← Bibliothèque</button>

      <header>
        <p className="eyebrow">{dt.articleRef} · {dt.mandatory ? "obligatoire" : "recommandé"}</p>
        <h1 className="font-display text-3xl text-ink-900">{dt.title}</h1>
      </header>

      {!doc ? (
        <div className="card p-8 text-center space-y-4">
          <p className="text-ink-600">Ce document n'a pas encore été généré.</p>
          <button type="button" className="btn-primary" onClick={generate}>Générer le document</button>
        </div>
      ) : (
        <>
          {doc.status !== "valide" && <Disclaimer>Brouillon généré — à relire et valider. Référence NIS2 : {dt.articleRef}.</Disclaimer>}

          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn-secondary" onClick={generate}>Régénérer</button>
            {!editing && <button type="button" className="btn-secondary" onClick={startEdit}>Éditer</button>}
            {editing && <button type="button" className="btn-primary" onClick={save}>Enregistrer (v{doc.version + 1})</button>}
            {NEXT_STATUS[doc.status] && <button type="button" className="btn-secondary" onClick={advance}>Passer en « {NEXT_STATUS[doc.status] === "en_revue" ? "revue" : "validé"} »</button>}
            <span className="text-sm text-ink-600 self-center">Version {doc.version} · {doc.history.length} version(s)</span>
          </div>

          {editing
            ? <SectionEditor sections={draft!} onChange={editSection} />
            : <article className="space-y-5">
                {doc.sections.map((s, i) => (
                  <div key={i}>
                    <h2 className="font-display text-lg text-ink-900">{s.heading}</h2>
                    <p className="text-ink-700 whitespace-pre-wrap text-sm mt-1">{s.body}</p>
                  </div>
                ))}
              </article>}
        </>
      )}
    </main>
  );
}
```

- [ ] **Step 3: `app/documents/[id]/page.tsx`**

```tsx
import { Nav } from "@/components/Nav";
import { DocumentView } from "@/components/document/DocumentView";

export default function DocumentPage({ params }: { params: { id: string } }) {
  return (<><Nav /><DocumentView id={params.id} /></>);
}
```

- [ ] **Step 4: vérifier**

Run: `npm run build` → OK. Preview : depuis la bibliothèque, ouvrir un document → si non généré, « Générer » crée le brouillon ; « Éditer » modifie une section et « Enregistrer » incrémente la version ; « Passer en revue » puis « validé » changent le statut (le disclaimer disparaît une fois validé) ; « Régénérer » réécrit depuis l'intake.

- [ ] **Step 5: Commit**

```bash
git add app/documents components/document
git commit -m "feat: page document — génération, éditeur de sections, versionnage, statuts"
```

---

## Task 9: Export unitaire PDF + DOCX (client)

**Files:**
- Create: `components/pdf/DocumentPDF.tsx`
- Create: `lib/exportPdf.ts`
- Create: `lib/exportDocx.ts`
- Create: `lib/slug.ts`
- Modify: `package.json` (ajouter `docx`)
- Modify: `components/document/DocumentView.tsx` (boutons d'export)
- Test: `lib/__tests__/slug.test.ts`

**Interfaces:**
- Consumes: `GeneratedDocument`/`Section` ; `DocumentType` ; `siteConfig`.
- Produces: `slug(s): string` ; `downloadPdf(dt, doc)` ; `downloadDocx(dt, doc)`.

- [ ] **Step 1: ajouter la dépendance `docx`**

Run: `npm install docx@^8`
Vérifier que `package.json` liste `docx` en dependencies, version 8.x.

- [ ] **Step 2: test `lib/__tests__/slug.test.ts`**

```ts
import { describe, it, expect } from "vitest";
import { slug } from "@/lib/slug";

describe("slug", () => {
  it("normalise accents, espaces et casse", () => {
    expect(slug("Politique de Sécurité des SI (PSSI)")).toBe("politique-de-securite-des-si-pssi");
  });
  it("évite les tirets en double et en bordure", () => {
    expect(slug("  A — B  ")).toBe("a-b");
  });
});
```

- [ ] **Step 3: run test (échec attendu)** — `npm test -- slug` → FAIL.

- [ ] **Step 4: `lib/slug.ts`**

```ts
export function slug(s: string): string {
  return s
    .normalize("NFD").replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
```

- [ ] **Step 5: run test (succès attendu)** — `npm test -- slug` → PASS.

- [ ] **Step 6: `components/pdf/DocumentPDF.tsx`**

```tsx
"use client";
import { Document, Page, Text, View, StyleSheet } from "@react-pdf/renderer";
import { siteConfig } from "@/lib/siteConfig";
import type { DocumentType, Section } from "@/lib/model";

const s = StyleSheet.create({
  page: { padding: 44, fontSize: 10, color: "#0E1626", fontFamily: "Helvetica" },
  brand: { fontSize: 9, color: "#475569", textTransform: "uppercase", letterSpacing: 1 },
  h1: { fontSize: 18, marginTop: 6, fontFamily: "Times-Roman" },
  meta: { color: "#475569", marginBottom: 14, marginTop: 2 },
  h2: { fontSize: 12, marginTop: 12, marginBottom: 3, fontFamily: "Times-Roman" },
  body: { lineHeight: 1.5 },
  disc: { marginTop: 18, padding: 10, backgroundColor: "#F7F8FA", borderWidth: 1, borderColor: "#E4E7EE", borderRadius: 4, color: "#475569" },
});

export function DocumentPDF({ dt, org, sections, validated }: { dt: DocumentType; org: string; sections: Section[]; validated: boolean }) {
  return (
    <Document>
      <Page size="A4" style={s.page}>
        <Text style={s.brand}>{siteConfig.name} · {org || "Organisation"}</Text>
        <Text style={s.h1}>{dt.title}</Text>
        <Text style={s.meta}>Référence NIS2 : {dt.articleRef} · {dt.mandatory ? "obligatoire" : "recommandé"}</Text>
        {sections.map((sec, i) => (
          <View key={i} wrap={false}>
            <Text style={s.h2}>{sec.heading}</Text>
            <Text style={s.body}>{sec.body}</Text>
          </View>
        ))}
        {!validated && (
          <Text style={s.disc}>Brouillon généré par {siteConfig.name} — à relire et valider par un humain. Ce document ne certifie pas la conformité NIS2. Contenu basé sur un modèle d'exemple à remplacer.</Text>
        )}
      </Page>
    </Document>
  );
}
```

- [ ] **Step 7: `lib/exportPdf.ts`**

```ts
import type { DocumentType, GeneratedDocument } from "@/lib/model";
import { siteConfig } from "@/lib/siteConfig";
import { slug } from "@/lib/slug";

export async function downloadPdf(dt: DocumentType, doc: GeneratedDocument, org: string) {
  const [{ pdf }, { DocumentPDF }] = await Promise.all([
    import("@react-pdf/renderer"),
    import("@/components/pdf/DocumentPDF"),
  ]);
  const blob = await pdf(
    DocumentPDF({ dt, org, sections: doc.sections, validated: doc.status === "valide" })
  ).toBlob();
  triggerDownload(blob, `${siteConfig.name.toLowerCase()}-${slug(dt.title)}.pdf`);
}

export function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}
```

- [ ] **Step 8: `lib/exportDocx.ts`**

```ts
import type { DocumentType, GeneratedDocument } from "@/lib/model";
import { siteConfig } from "@/lib/siteConfig";
import { slug } from "@/lib/slug";
import { triggerDownload } from "./exportPdf";

export async function downloadDocx(dt: DocumentType, doc: GeneratedDocument, org: string) {
  const { Document, Packer, Paragraph, HeadingLevel, TextRun } = await import("docx");

  const children = [
    new Paragraph({ text: `${siteConfig.name} · ${org || "Organisation"}`, spacing: { after: 80 } }),
    new Paragraph({ text: dt.title, heading: HeadingLevel.HEADING_1 }),
    new Paragraph({ text: `Référence NIS2 : ${dt.articleRef} · ${dt.mandatory ? "obligatoire" : "recommandé"}`, spacing: { after: 200 } }),
  ];
  for (const sec of doc.sections) {
    children.push(new Paragraph({ text: sec.heading, heading: HeadingLevel.HEADING_2 }));
    children.push(new Paragraph({ children: [new TextRun(sec.body)] }));
  }
  if (doc.status !== "valide") {
    children.push(new Paragraph({ spacing: { before: 240 }, children: [new TextRun({ text: `Brouillon généré par ${siteConfig.name} — à relire et valider. Ne certifie pas la conformité NIS2. Modèle d'exemple à remplacer.`, italics: true, color: "475569" })] }));
  }

  const blob = await Packer.toBlob(new Document({ sections: [{ children }] }));
  triggerDownload(blob, `${siteConfig.name.toLowerCase()}-${slug(dt.title)}.docx`);
}
```

- [ ] **Step 9: brancher les boutons dans `DocumentView.tsx`**

Ajouter en haut les imports :
```tsx
import { downloadPdf } from "@/lib/exportPdf";
import { downloadDocx } from "@/lib/exportDocx";
```
Puis, dans la barre d'actions (quand `doc` existe), ajouter après le bouton de statut :
```tsx
            <button type="button" className="btn-secondary" onClick={() => downloadPdf(dt, doc!, (store.intake.raison_sociale as string) || "")}>PDF</button>
            <button type="button" className="btn-secondary" onClick={() => downloadDocx(dt, doc!, (store.intake.raison_sociale as string) || "")}>DOCX</button>
```

- [ ] **Step 10: vérifier**

Run: `npm run build` → OK (docx et react-pdf importés dynamiquement, hors graphe serveur).
Run: `npm test` → toutes les suites vertes (catalogue, templates, generate, store, slug, eligibility, smoke).
Preview : sur un document généré, « PDF » télécharge un `*.pdf` et « DOCX » un `*.docx`, tous deux avec en-tête org + référence NIS2 + disclaimer (si non validé) ; aucun verdict « conforme ».

- [ ] **Step 11: Commit**

```bash
git add -A
git commit -m "feat: export unitaire PDF (react-pdf) + DOCX (docx) avec en-tête org et disclaimers"
```

---

## Self-Review (effectuée)

- **Couverture spec :** catalogue 15 domaines / ~52 docs (Task 1) · modèles SAMPLE squelettes+overrides (Task 2) · intake (Task 3 schéma + Task 6 UI) · génération déterministe (Task 3) · store/statuts/versions/complétude (Task 4) · retrait v1 + accueil (Task 5) · bibliothèque par domaine + badges + complétude + tout générer + filtre obligatoires (Task 7) · page document éditeur/versions/statuts (Task 8) · export PDF+DOCX unitaire (Task 9). Garde-fous (SAMPLE, pas de « conforme », article NIS2, disclaimers, siteConfig, pas de PII URL) présents. ✅
- **Hors scope confirmé :** comptes/Stripe/Supabase, ZIP/dossier consolidé, coffre à preuves, IA réelle — non inclus. ✅
- **Cohérence des types :** `GeneratedDocument`/`Section`/`DocStatus`/`Completeness`/`Intake`/`DocumentType` définis en Task 1, consommés à l'identique (Tasks 3,4,7,8,9). `createDocument`/`saveSections`/`setStatus`/`computeCompleteness`/`generateDocument`/`buildTemplate`/`slug`/`downloadPdf`/`downloadDocx`/`triggerDownload`/`statusLabel` : signatures stables de la définition à l'usage. ✅
- **Placeholders :** les 404 temporaires inter-tâches (`/bibliotheque`, `/documents/[id]`) sont des états intermédiaires explicitement comblés aux tâches suivantes, pas des TODO résiduels.
