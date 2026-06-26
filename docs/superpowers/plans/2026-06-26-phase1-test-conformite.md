# Phase 1 — Test de conformité NIS2 → rapport PDF — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Construire, dans une app Next.js séparée, un test de conformité NIS2/ReCyF sans login qui produit un score de complétude + plan d'action priorisé exportable en PDF.

**Architecture:** App Next.js 14 (App Router) autonome `ardentis-app`. Contenu réglementaire = données `SAMPLE` séparées du code (`content/recyf/`). Logique de scoring = fonctions pures testées (TDD). Wizard 3 étapes côté client (pas de PII dans l'URL). PDF généré côté client via `@react-pdf/renderer`. Pas de Supabase/Stripe/email en Phase 1.

**Tech Stack:** Next.js 14, React 18, TypeScript 5, Tailwind CSS 3, Vitest, `@react-pdf/renderer`.

## Global Constraints

- **Next.js** `14.2.x`, **React** `18.3.x`, **Tailwind** `3.4.x`, **TypeScript** `5.5.x` (alignés sur la landing `nis2-audit-pack`).
- **Aucune dépendance hors** : `next`, `react`, `react-dom`, `tailwindcss`, `autoprefixer`, `postcss`, `typescript`, `@types/*`, `vitest`, `@react-pdf/renderer`. Pas d'autre lib.
- **Marque jamais en dur** → lire depuis `lib/siteConfig.ts` (`siteConfig.name` = `"Ardentis"`).
- **Vocabulaire imposé** : « complétude » / « préparation ». La chaîne « conforme » / « conformité » ne doit JAMAIS apparaître comme un verdict sur l'utilisateur dans la sortie du moteur (`ScoreResult`) ni sur la jauge. (Le mot peut figurer dans des disclaimers du type « ne certifie pas la conformité ».)
- **Design sobre** : palette `ink`/`cloud`/`brand`/`positive` ci-dessous, polices Source Serif 4 (display) + Inter (sans). **Zéro violet, zéro glow coloré.** `prefers-reduced-motion` respecté.
- **RGPD** : aucune PII ni réponse dans l'URL. Capture email optionnelle, consentie, non bloquante.
- **Contenu ReCyF = SAMPLE** : chaque fichier de `content/recyf/` porte un bandeau `⚠ CONTENU D'EXEMPLE — À REMPLACER PAR LE CONTENU ReCyF VALIDÉ` et chaque enregistrement a `isSample: true`.

---

## Task 1: Scaffold de l'app, design system & infra de test

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `next.config.mjs`
- Create: `postcss.config.mjs`
- Create: `tailwind.config.ts`
- Create: `next-env.d.ts`
- Create: `vitest.config.ts`
- Create: `app/globals.css`
- Create: `app/layout.tsx`
- Create: `app/page.tsx`
- Create: `lib/siteConfig.ts`
- Test: `lib/__tests__/smoke.test.ts`

**Interfaces:**
- Produces: `siteConfig` (`{ name, tagline, domain, url, contactEmail, legalEntity }`), alias `@/*` → racine du projet, scripts `npm run dev` / `npm run build` / `npm test`.

- [ ] **Step 1: `package.json`**

```json
{
  "name": "ardentis-app",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint",
    "test": "vitest run",
    "test:watch": "vitest"
  },
  "dependencies": {
    "next": "14.2.35",
    "react": "18.3.1",
    "react-dom": "18.3.1",
    "@react-pdf/renderer": "3.4.5"
  },
  "devDependencies": {
    "@types/node": "20.14.10",
    "@types/react": "18.3.3",
    "@types/react-dom": "18.3.0",
    "autoprefixer": "10.4.19",
    "postcss": "8.4.39",
    "tailwindcss": "3.4.6",
    "typescript": "5.5.3",
    "vitest": "1.6.0"
  }
}
```

- [ ] **Step 2: configs**

`tsconfig.json`:
```json
{
  "compilerOptions": {
    "target": "ES2020",
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [{ "name": "next" }],
    "paths": { "@/*": ["./*"] }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

`next.config.mjs`:
```js
/** @type {import('next').NextConfig} */
const nextConfig = {};
export default nextConfig;
```

`postcss.config.mjs`:
```js
export default { plugins: { tailwindcss: {}, autoprefixer: {} } };
```

`next-env.d.ts`:
```ts
/// <reference types="next" />
/// <reference types="next/image-types/global" />
```

`vitest.config.ts`:
```ts
import { defineConfig } from "vitest/config";
import { resolve } from "node:path";

export default defineConfig({
  resolve: { alias: { "@": resolve(__dirname, ".") } },
  test: { environment: "node", include: ["**/__tests__/**/*.test.ts"] },
});
```

- [ ] **Step 3: `tailwind.config.ts` (tokens repris de la landing — sobres, sans glow)**

```ts
import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: { 950: "#080C16", 900: "#0E1626", 800: "#1B2436", 700: "#334155", 600: "#475569" },
        cloud: { 50: "#F7F8FA", 100: "#F0F2F6", 200: "#E4E7EE", 300: "#D4D9E3" },
        brand: { 50: "#EEF2F7", 100: "#D9E1EC", 200: "#B2C2D6", 400: "#3D5F8A", 500: "#2C4C73", 600: "#1E3A5F", 700: "#162C49" },
        positive: { 50: "#ECFDF3", 100: "#D1FADF", 600: "#067647", 700: "#05603A" },
        warn: { 50: "#FFF7ED", 100: "#FFEDD5", 600: "#C2410C", 700: "#9A3412" },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "Georgia", "Cambria", "serif"],
      },
      maxWidth: { container: "1180px" },
      borderRadius: { "4xl": "1rem" },
      boxShadow: {
        card: "0 1px 2px rgba(14,22,38,0.04), 0 1px 3px rgba(14,22,38,0.06)",
        "card-hover": "0 6px 16px -4px rgba(14,22,38,0.10), 0 2px 6px -2px rgba(14,22,38,0.06)",
      },
    },
  },
  plugins: [],
};

export default config;
```

- [ ] **Step 4: `app/globals.css` (tokens + boutons + cartes, repris de la landing)**

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

:root { --container-px: clamp(1.25rem, 5vw, 2rem); }

html { scroll-behavior: smooth; -webkit-font-smoothing: antialiased; text-rendering: optimizeLegibility; }
body { background-color: #ffffff; color: #0e1626; }

@layer base { h1, h2, h3 { letter-spacing: -0.011em; } }

@layer components {
  .container-page { width: 100%; max-width: 1180px; margin-inline: auto; padding-inline: var(--container-px); }
  .eyebrow { display: inline-flex; align-items: center; gap: 0.5rem; font-size: 0.74rem; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; color: #475569; }
  .btn-primary { display: inline-flex; align-items: center; justify-content: center; gap: 0.5rem; padding: 0.78rem 1.4rem; border-radius: 0.55rem; font-weight: 600; font-size: 0.95rem; color: #fff; background-color: #0e1626; border: 1px solid #0e1626; transition: background-color .18s ease, transform .18s ease; }
  .btn-primary:hover { background-color: #1b2436; transform: translateY(-1px); }
  .btn-primary:disabled { opacity: .45; cursor: not-allowed; transform: none; }
  .btn-primary:focus-visible { outline: 2px solid #1E3A5F; outline-offset: 2px; }
  .btn-secondary { display: inline-flex; align-items: center; justify-content: center; gap: 0.5rem; padding: 0.78rem 1.4rem; border-radius: 0.55rem; font-weight: 600; font-size: 0.95rem; color: #1b2436; background: #fff; border: 1px solid #d4d9e3; transition: border-color .18s ease, background-color .18s ease; }
  .btn-secondary:hover { border-color: #94a3b8; background-color: #f7f8fa; }
  .btn-secondary:focus-visible { outline: 2px solid #1E3A5F; outline-offset: 2px; }
  .card { background: #fff; border: 1px solid #e4e7ee; border-radius: 0.75rem; box-shadow: 0 1px 2px rgba(14,22,38,0.04); }
}

@media (prefers-reduced-motion: reduce) {
  html { scroll-behavior: auto; }
  * { transition: none !important; }
}
```

- [ ] **Step 5: `lib/siteConfig.ts`**

```ts
export const siteConfig = {
  name: "Ardentis",
  tagline: "Votre préparation NIS2, mesurée et documentée",
  domain: "ardentis.fr",
  url: "https://ardentis.fr",
  contactEmail: "contact@ardentis.fr",
  legalEntity: "Ardentis SAS",
} as const;

export type SiteConfig = typeof siteConfig;
```

- [ ] **Step 6: `app/layout.tsx`**

```tsx
import type { Metadata } from "next";
import { Inter, Source_Serif_4 } from "next/font/google";
import { siteConfig } from "@/lib/siteConfig";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const display = Source_Serif_4({ subsets: ["latin"], variable: "--font-display", display: "swap", weight: ["400", "500", "600", "700"] });

export const metadata: Metadata = {
  title: `${siteConfig.name} — Test de préparation NIS2`,
  description: "Évaluez votre préparation NIS2/ReCyF et obtenez un plan d'action priorisé. Outil indicatif — ne certifie pas la conformité.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${inter.variable} ${display.variable}`}>
      <body className="font-sans antialiased text-ink-900">{children}</body>
    </html>
  );
}
```

- [ ] **Step 7: `app/page.tsx` (accueil minimal → entrée du test)**

```tsx
import Link from "next/link";
import { siteConfig } from "@/lib/siteConfig";

export default function Home() {
  return (
    <main className="container-page py-24">
      <p className="eyebrow">{siteConfig.name}</p>
      <h1 className="font-display text-4xl sm:text-5xl text-ink-900 mt-3 max-w-2xl">
        Mesurez votre préparation NIS2 en quelques minutes
      </h1>
      <p className="mt-5 text-lg text-ink-600 max-w-xl">
        Un test indicatif qui évalue votre complétude par objectif ReCyF et
        produit un plan d'action priorisé. {siteConfig.name} ne certifie pas la
        conformité : seul un auditeur ou l'ANSSI peut la trancher.
      </p>
      <div className="mt-8">
        <Link href="/diagnostic" className="btn-primary">Commencer le test</Link>
      </div>
    </main>
  );
}
```

- [ ] **Step 8: test smoke `lib/__tests__/smoke.test.ts`**

```ts
import { describe, it, expect } from "vitest";
import { siteConfig } from "@/lib/siteConfig";

describe("scaffold", () => {
  it("expose le nom de marque via siteConfig", () => {
    expect(siteConfig.name).toBe("Ardentis");
  });
});
```

- [ ] **Step 9: installer & vérifier**

Run: `npm install`
Then: `npm test`
Expected: 1 test PASS.
Then: `npm run build`
Expected: build Next.js OK (route `/` et `/diagnostic` — `/diagnostic` 404 pour l'instant, c'est attendu : ne pas la lier au build avant Task 4. Si le build échoue à cause du lien, créer un stub `app/diagnostic/page.tsx` retournant `<div/>`, qui sera remplacé en Task 4).

- [ ] **Step 10: Commit**

```bash
git add -A
git commit -m "feat: scaffold ardentis-app (Next 14, Tailwind tokens sobres, vitest)"
```

---

## Task 2: Types du moteur & contenu ReCyF SAMPLE

**Files:**
- Create: `lib/types.ts`
- Create: `content/recyf/eligibility.ts`
- Create: `content/recyf/objectives.ts`
- Create: `content/recyf/questions.ts`
- Create: `content/recyf/index.ts`
- Test: `content/recyf/__tests__/content.test.ts`

**Interfaces:**
- Produces:
  - Types : `EligibilityQuestion`, `Objective`, `Question`, `QuestionOption`, `RelatedDocument`, `Answers` (`Record<string, string|number>`), `EligibilityAnswers` (`Record<string, string>`), `ObjectiveScore`, `ActionItem`, `ScoreResult`, `EligibilityResult`.
  - Données : `eligibilityQuestions: EligibilityQuestion[]`, `objectives: Objective[]`, `questions: Question[]`, `recyfContent` (`{ eligibilityQuestions, objectives, questions, isSample: true }`).

- [ ] **Step 1: écrire le test de cohérence du contenu `content/recyf/__tests__/content.test.ts`**

```ts
import { describe, it, expect } from "vitest";
import { objectives, questions, eligibilityQuestions } from "@/content/recyf";

describe("contenu ReCyF SAMPLE", () => {
  it("a au moins 3 objectifs, tous marqués SAMPLE avec un poids positif", () => {
    expect(objectives.length).toBeGreaterThanOrEqual(3);
    for (const o of objectives) {
      expect(o.isSample).toBe(true);
      expect(o.weight).toBeGreaterThan(0);
      expect(o.relatedDocuments.length).toBeGreaterThan(0);
    }
  });

  it("rattache chaque question à un objectif existant", () => {
    const ids = new Set(objectives.map((o) => o.id));
    for (const q of questions) {
      expect(ids.has(q.objectiveId)).toBe(true);
      expect(q.options.length).toBeGreaterThan(0);
      for (const opt of q.options) {
        expect(opt.completeness).toBeGreaterThanOrEqual(0);
        expect(opt.completeness).toBeLessThanOrEqual(1);
      }
    }
  });

  it("a au moins une question par objectif", () => {
    for (const o of objectives) {
      expect(questions.some((q) => q.objectiveId === o.id)).toBe(true);
    }
  });

  it("propose au moins une question d'assujettissement", () => {
    expect(eligibilityQuestions.length).toBeGreaterThan(0);
  });
});
```

- [ ] **Step 2: lancer le test (échec attendu)**

Run: `npm test -- content`
Expected: FAIL (modules introuvables).

- [ ] **Step 3: `lib/types.ts`**

```ts
// Types du moteur de test. Le CONTENU est fourni en données (content/recyf),
// jamais en dur dans le code.

export interface EligibilityOption { value: string; label: string; }
export interface EligibilityQuestion {
  id: string;
  label: string;
  helpText?: string;
  type: "single";
  options: EligibilityOption[];
}
export type EligibilityAnswers = Record<string, string>; // questionId -> value

export interface RelatedDocument { id: string; title: string; }

export interface Objective {
  id: string;
  code: string;          // référence ReCyF affichée
  title: string;
  description: string;
  weight: number;        // pondération dans le score global
  relatedDocuments: RelatedDocument[];
  isSample: true;
}

export interface QuestionOption {
  value: string;
  label: string;
  completeness: number;  // 0..1 — contribution de cette réponse à la complétude
}
export interface Question {
  id: string;
  objectiveId: string;
  label: string;
  helpText?: string;
  type: "yesno" | "single" | "maturity";
  options: QuestionOption[];
  evidenceExpected?: string; // libellé de la preuve attendue (affiché, pas d'upload en P1)
  isSample: true;
}
export type Answers = Record<string, string>; // questionId -> option.value

export interface ObjectiveScore {
  objectiveId: string;
  code: string;
  title: string;
  completeness: number;  // 0..1
  weight: number;
}
export interface ActionItem {
  questionId: string;
  objectiveId: string;
  objectiveTitle: string;
  missing: string;        // ce qui manque (libellé de la question)
  criticality: number;    // = poids de l'objectif
  evidenceExpected?: string;
  relatedDocuments: RelatedDocument[];
}
export interface ScoreResult {
  global: number;                 // 0..100
  perObjective: ObjectiveScore[];
  actionItems: ActionItem[];
}

export type EligibilityStatus = "likely_subject" | "to_verify";
export interface EligibilityResult {
  status: EligibilityStatus;
  rationale: string;
}
```

- [ ] **Step 4: `content/recyf/objectives.ts` (SAMPLE)**

```ts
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
```

- [ ] **Step 5: `content/recyf/questions.ts` (SAMPLE)**

```ts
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
```

- [ ] **Step 6: `content/recyf/eligibility.ts` (SAMPLE)**

```ts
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
```

- [ ] **Step 7: `content/recyf/index.ts`**

```ts
// ⚠ CONTENU D'EXEMPLE — agrégation du contenu ReCyF SAMPLE.
export { eligibilityQuestions } from "./eligibility";
export { objectives } from "./objectives";
export { questions } from "./questions";

import { eligibilityQuestions } from "./eligibility";
import { objectives } from "./objectives";
import { questions } from "./questions";

export const recyfContent = {
  eligibilityQuestions,
  objectives,
  questions,
  isSample: true as const,
};
```

- [ ] **Step 8: lancer le test (succès attendu)**

Run: `npm test -- content`
Expected: 4 tests PASS.

- [ ] **Step 9: Commit**

```bash
git add -A
git commit -m "feat: types du moteur + contenu ReCyF SAMPLE (données séparées du code)"
```

---

## Task 3: Moteur de scoring & d'assujettissement (TDD)

**Files:**
- Create: `lib/scoring.ts`
- Create: `lib/eligibility.ts`
- Test: `lib/__tests__/scoring.test.ts`
- Test: `lib/__tests__/eligibility.test.ts`

**Interfaces:**
- Consumes: types de `@/lib/types`, données de `@/content/recyf`.
- Produces:
  - `computeScore(objectives: Objective[], questions: Question[], answers: Answers): ScoreResult`
  - `objectiveCompleteness(objectiveId: string, questions: Question[], answers: Answers): number`
  - `evaluateEligibility(answers: EligibilityAnswers): EligibilityResult`
  - Constante exportée `COMPLETENESS_THRESHOLD = 1` (une question est « satisfaite » si sa complétude ≥ ce seuil… voir step — on utilise `< 1`).

- [ ] **Step 1: test scoring `lib/__tests__/scoring.test.ts`**

```ts
import { describe, it, expect } from "vitest";
import { computeScore, objectiveCompleteness } from "@/lib/scoring";
import type { Objective, Question, Answers } from "@/lib/types";

const objs: Objective[] = [
  { id: "A", code: "R1", title: "Obj A", description: "", weight: 2, relatedDocuments: [{ id: "D1", title: "Doc A" }], isSample: true },
  { id: "B", code: "R2", title: "Obj B", description: "", weight: 1, relatedDocuments: [{ id: "D2", title: "Doc B" }], isSample: true },
];
const qs: Question[] = [
  { id: "qa1", objectiveId: "A", type: "yesno", label: "A1", options: [{ value: "yes", label: "Oui", completeness: 1 }, { value: "no", label: "Non", completeness: 0 }], isSample: true },
  { id: "qa2", objectiveId: "A", type: "yesno", label: "A2", options: [{ value: "yes", label: "Oui", completeness: 1 }, { value: "no", label: "Non", completeness: 0 }], isSample: true },
  { id: "qb1", objectiveId: "B", type: "yesno", label: "B1", options: [{ value: "yes", label: "Oui", completeness: 1 }, { value: "no", label: "Non", completeness: 0 }], isSample: true },
];

describe("objectiveCompleteness", () => {
  it("moyenne la complétude des réponses; non répondu compte 0", () => {
    const answers: Answers = { qa1: "yes", qa2: "no" }; // 1 et 0 -> 0.5
    expect(objectiveCompleteness("A", qs, answers)).toBeCloseTo(0.5);
  });
  it("compte 0 pour un objectif sans aucune réponse", () => {
    expect(objectiveCompleteness("A", qs, {})).toBe(0);
  });
});

describe("computeScore", () => {
  it("calcule un score global pondéré sur 0..100", () => {
    const answers: Answers = { qa1: "yes", qa2: "yes", qb1: "no" }; // A=1 (w2), B=0 (w1) -> (2*1+1*0)/3 = .666 -> 67
    const res = computeScore(objs, qs, answers);
    expect(res.global).toBe(67);
    expect(res.perObjective.find((o) => o.objectiveId === "A")!.completeness).toBeCloseTo(1);
    expect(res.perObjective.find((o) => o.objectiveId === "B")!.completeness).toBeCloseTo(0);
  });

  it("génère un actionItem par question non pleinement satisfaite, trié par criticité décroissante", () => {
    const answers: Answers = { qa1: "yes", qa2: "no", qb1: "no" };
    const res = computeScore(objs, qs, answers);
    const ids = res.actionItems.map((a) => a.questionId);
    expect(ids).toContain("qa2"); // complétude 0
    expect(ids).toContain("qb1");
    expect(ids).not.toContain("qa1"); // complétude 1 -> satisfait
    // qa2 (criticité 2) avant qb1 (criticité 1)
    expect(res.actionItems[0].criticality).toBeGreaterThanOrEqual(res.actionItems[1].criticality);
    expect(res.actionItems.find((a) => a.questionId === "qa2")!.relatedDocuments[0].title).toBe("Doc A");
  });

  it("ne contient jamais le mot 'conforme' dans la sortie", () => {
    const res = computeScore(objs, qs, { qa1: "yes" });
    expect(JSON.stringify(res).toLowerCase()).not.toContain("conforme");
  });
});
```

- [ ] **Step 2: lancer (échec attendu)**

Run: `npm test -- scoring`
Expected: FAIL (module `@/lib/scoring` introuvable).

- [ ] **Step 3: implémenter `lib/scoring.ts`**

```ts
import type { Objective, Question, Answers, ObjectiveScore, ActionItem, ScoreResult } from "@/lib/types";

// Une question est « satisfaite » quand la complétude de la réponse atteint ce seuil.
export const COMPLETENESS_THRESHOLD = 1;

function answeredCompleteness(q: Question, answers: Answers): number | null {
  const value = answers[q.id];
  if (value === undefined) return null;
  const opt = q.options.find((o) => o.value === value);
  return opt ? opt.completeness : null;
}

export function objectiveCompleteness(objectiveId: string, questions: Question[], answers: Answers): number {
  const qs = questions.filter((q) => q.objectiveId === objectiveId);
  if (qs.length === 0) return 0;
  // Non répondu compte 0 (le total des questions de l'objectif est le dénominateur).
  const sum = qs.reduce((acc, q) => acc + (answeredCompleteness(q, answers) ?? 0), 0);
  return sum / qs.length;
}

export function computeScore(objectives: Objective[], questions: Question[], answers: Answers): ScoreResult {
  const perObjective: ObjectiveScore[] = objectives.map((o) => ({
    objectiveId: o.id,
    code: o.code,
    title: o.title,
    completeness: objectiveCompleteness(o.id, questions, answers),
    weight: o.weight,
  }));

  const totalWeight = objectives.reduce((acc, o) => acc + o.weight, 0) || 1;
  const weighted = perObjective.reduce((acc, s) => acc + s.completeness * s.weight, 0);
  const global = Math.round((weighted / totalWeight) * 100);

  const byId = new Map(objectives.map((o) => [o.id, o]));
  const actionItems: ActionItem[] = [];
  for (const q of questions) {
    const c = answeredCompleteness(q, answers) ?? 0;
    if (c < COMPLETENESS_THRESHOLD) {
      const o = byId.get(q.objectiveId)!;
      actionItems.push({
        questionId: q.id,
        objectiveId: o.id,
        objectiveTitle: o.title,
        missing: q.label,
        criticality: o.weight,
        evidenceExpected: q.evidenceExpected,
        relatedDocuments: o.relatedDocuments,
      });
    }
  }
  actionItems.sort((a, b) => b.criticality - a.criticality);

  return { global, perObjective, actionItems };
}
```

- [ ] **Step 4: lancer (succès attendu)**

Run: `npm test -- scoring`
Expected: tous PASS.

- [ ] **Step 5: test assujettissement `lib/__tests__/eligibility.test.ts`**

```ts
import { describe, it, expect } from "vitest";
import { evaluateEligibility } from "@/lib/eligibility";

describe("evaluateEligibility (indicatif, SAMPLE)", () => {
  it("classe 'likely_subject' un secteur listé de taille moyenne/grande", () => {
    expect(evaluateEligibility({ "elig-sector": "energy", "elig-size": "medium" }).status).toBe("likely_subject");
    expect(evaluateEligibility({ "elig-sector": "health", "elig-size": "large" }).status).toBe("likely_subject");
  });
  it("classe 'to_verify' une petite structure ou un secteur non listé", () => {
    expect(evaluateEligibility({ "elig-sector": "energy", "elig-size": "small" }).status).toBe("to_verify");
    expect(evaluateEligibility({ "elig-sector": "other", "elig-size": "large" }).status).toBe("to_verify");
  });
  it("classe 'to_verify' quand des réponses manquent", () => {
    expect(evaluateEligibility({}).status).toBe("to_verify");
  });
});
```

- [ ] **Step 6: lancer (échec attendu)**

Run: `npm test -- eligibility`
Expected: FAIL.

- [ ] **Step 7: implémenter `lib/eligibility.ts`**

```ts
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
```

- [ ] **Step 8: lancer (succès attendu) + suite complète**

Run: `npm test`
Expected: tous les tests PASS (smoke + content + scoring + eligibility).

- [ ] **Step 9: Commit**

```bash
git add -A
git commit -m "feat: moteur de scoring (complétude pondérée + plan d'action) et assujettissement, en TDD"
```

---

## Task 4: État du wizard + écran 1 (assujettissement)

**Files:**
- Create: `lib/useDiagnosticState.ts`
- Create: `components/diagnostic/Stepper.tsx`
- Create: `components/diagnostic/Disclaimer.tsx`
- Create: `components/diagnostic/EligibilityStep.tsx`
- Create: `app/diagnostic/page.tsx` (remplace le stub éventuel de Task 1)
- Create: `components/diagnostic/DiagnosticWizard.tsx`

**Interfaces:**
- Consumes: `eligibilityQuestions`, `objectives`, `questions` de `@/content/recyf`; `evaluateEligibility`, `computeScore`.
- Produces:
  - Hook `useDiagnosticState()` → `{ step, setStep, eligAnswers, setEligAnswer, answers, setAnswer, reset }` avec persistance `localStorage` (clé `ardentis-diagnostic-v1`).
  - `type Step = "eligibility" | "assessment" | "result"`.
  - `<DiagnosticWizard />` (client component) monté par `app/diagnostic/page.tsx`.

- [ ] **Step 1: `lib/useDiagnosticState.ts`**

```ts
"use client";
import { useEffect, useState } from "react";
import type { Answers, EligibilityAnswers } from "@/lib/types";

export type Step = "eligibility" | "assessment" | "result";
const KEY = "ardentis-diagnostic-v1";

interface Persisted {
  step: Step;
  eligAnswers: EligibilityAnswers;
  answers: Answers;
}

const EMPTY: Persisted = { step: "eligibility", eligAnswers: {}, answers: {} };

export function useDiagnosticState() {
  const [state, setState] = useState<Persisted>(EMPTY);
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
    step: state.step,
    eligAnswers: state.eligAnswers,
    answers: state.answers,
    setStep: (step: Step) => setState((s) => ({ ...s, step })),
    setEligAnswer: (id: string, value: string) =>
      setState((s) => ({ ...s, eligAnswers: { ...s.eligAnswers, [id]: value } })),
    setAnswer: (id: string, value: string) =>
      setState((s) => ({ ...s, answers: { ...s.answers, [id]: value } })),
    reset: () => setState(EMPTY),
  };
}
```

- [ ] **Step 2: `components/diagnostic/Disclaimer.tsx`**

```tsx
export function Disclaimer({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-sm text-ink-600 bg-cloud-50 border border-cloud-200 rounded-lg px-4 py-3">
      <span className="font-semibold text-ink-700">À noter — </span>
      {children}
    </p>
  );
}
```

- [ ] **Step 3: `components/diagnostic/Stepper.tsx`**

```tsx
import type { Step } from "@/lib/useDiagnosticState";

const STEPS: { id: Step; label: string }[] = [
  { id: "eligibility", label: "Assujettissement" },
  { id: "assessment", label: "Auto-évaluation" },
  { id: "result", label: "Résultat" },
];

export function Stepper({ current }: { current: Step }) {
  const idx = STEPS.findIndex((s) => s.id === current);
  return (
    <ol className="flex items-center gap-3 text-sm">
      {STEPS.map((s, i) => (
        <li key={s.id} className="flex items-center gap-3">
          <span className={`flex items-center gap-2 ${i <= idx ? "text-ink-900 font-semibold" : "text-ink-600"}`}>
            <span className={`grid place-items-center h-6 w-6 rounded-full text-xs border ${i <= idx ? "bg-ink-900 text-white border-ink-900" : "border-cloud-300 text-ink-600"}`}>{i + 1}</span>
            {s.label}
          </span>
          {i < STEPS.length - 1 && <span className="h-px w-6 bg-cloud-300" />}
        </li>
      ))}
    </ol>
  );
}
```

- [ ] **Step 4: `components/diagnostic/EligibilityStep.tsx`**

```tsx
"use client";
import { eligibilityQuestions } from "@/content/recyf";
import { evaluateEligibility } from "@/lib/eligibility";
import { Disclaimer } from "./Disclaimer";
import type { EligibilityAnswers } from "@/lib/types";

export function EligibilityStep({
  answers, onAnswer, onNext,
}: {
  answers: EligibilityAnswers;
  onAnswer: (id: string, value: string) => void;
  onNext: () => void;
}) {
  const allAnswered = eligibilityQuestions.every((q) => answers[q.id]);
  const result = allAnswered ? evaluateEligibility(answers) : null;

  return (
    <div className="space-y-8">
      <header>
        <h2 className="font-display text-2xl text-ink-900">Êtes-vous concerné par NIS2 ?</h2>
        <p className="mt-2 text-ink-600">Quelques questions pour situer votre organisation. Statut indicatif uniquement.</p>
      </header>

      {eligibilityQuestions.map((q) => (
        <fieldset key={q.id} className="space-y-3">
          <legend className="font-medium text-ink-900">{q.label}</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {q.options.map((o) => {
              const selected = answers[q.id] === o.value;
              return (
                <button
                  key={o.value}
                  type="button"
                  onClick={() => onAnswer(q.id, o.value)}
                  className={`text-left px-4 py-3 rounded-lg border transition ${selected ? "border-brand-600 bg-brand-50 text-ink-900" : "border-cloud-200 hover:border-cloud-300"}`}
                  aria-pressed={selected}
                >
                  {o.label}
                </button>
              );
            })}
          </div>
        </fieldset>
      ))}

      {result && (
        <div className="space-y-3">
          <div className={`rounded-lg border px-4 py-3 ${result.status === "likely_subject" ? "border-brand-200 bg-brand-50" : "border-warn-100 bg-warn-50"}`}>
            <p className="font-semibold text-ink-900">
              {result.status === "likely_subject" ? "Probablement concerné par NIS2" : "À vérifier"}
            </p>
            <p className="text-sm text-ink-600 mt-1">{result.rationale}</p>
          </div>
          <Disclaimer>Ce statut est <strong>indicatif</strong> et ne constitue pas un verdict légal. Seuls un auditeur ou l'ANSSI peuvent statuer sur votre assujettissement.</Disclaimer>
        </div>
      )}

      <div className="flex justify-end">
        <button type="button" className="btn-primary" disabled={!allAnswered} onClick={onNext}>
          Continuer vers l'auto-évaluation
        </button>
      </div>
    </div>
  );
}
```

- [ ] **Step 5: `components/diagnostic/DiagnosticWizard.tsx` (orchestration — écrans 2 et 3 ajoutés aux Tasks 5-6)**

```tsx
"use client";
import { useDiagnosticState } from "@/lib/useDiagnosticState";
import { Stepper } from "./Stepper";
import { EligibilityStep } from "./EligibilityStep";
import { siteConfig } from "@/lib/siteConfig";

export function DiagnosticWizard() {
  const s = useDiagnosticState();
  if (!s.hydrated) return null;

  return (
    <main className="container-page py-12 sm:py-16 max-w-3xl">
      <p className="eyebrow">{siteConfig.name} · Test de préparation NIS2</p>
      <div className="mt-4 mb-10"><Stepper current={s.step} /></div>

      {s.step === "eligibility" && (
        <EligibilityStep
          answers={s.eligAnswers}
          onAnswer={s.setEligAnswer}
          onNext={() => s.setStep("assessment")}
        />
      )}

      {s.step === "assessment" && (
        <div className="text-ink-600">Auto-évaluation — ajoutée en Task 5.</div>
      )}

      {s.step === "result" && (
        <div className="text-ink-600">Résultat — ajouté en Task 6.</div>
      )}
    </main>
  );
}
```

- [ ] **Step 6: `app/diagnostic/page.tsx`**

```tsx
import { DiagnosticWizard } from "@/components/diagnostic/DiagnosticWizard";

export default function DiagnosticPage() {
  return <DiagnosticWizard />;
}
```

- [ ] **Step 7: vérifier le build & l'écran**

Run: `npm run build`
Expected: build OK.
Puis vérifier visuellement (preview) : `/diagnostic` affiche le stepper + l'étape assujettissement ; sélectionner les deux réponses fait apparaître le statut + disclaimer ; le bouton « Continuer » devient actif et passe à l'écran 2 (placeholder).

- [ ] **Step 8: Commit**

```bash
git add -A
git commit -m "feat: wizard diagnostic (état persistant) + écran assujettissement"
```

---

## Task 5: Écran 2 — auto-évaluation (questionnaire par objectif)

**Files:**
- Create: `components/diagnostic/AssessmentStep.tsx`
- Modify: `components/diagnostic/DiagnosticWizard.tsx` (brancher l'écran 2)

**Interfaces:**
- Consumes: `objectives`, `questions` de `@/content/recyf`; état `answers` + `setAnswer` du hook.
- Produces: `<AssessmentStep answers onAnswer onBack onFinish />` — `onFinish` n'est activable que lorsque **toutes** les questions ont une réponse.

- [ ] **Step 1: `components/diagnostic/AssessmentStep.tsx`**

```tsx
"use client";
import { objectives, questions } from "@/content/recyf";
import { Disclaimer } from "./Disclaimer";
import type { Answers } from "@/lib/types";

export function AssessmentStep({
  answers, onAnswer, onBack, onFinish,
}: {
  answers: Answers;
  onAnswer: (id: string, value: string) => void;
  onBack: () => void;
  onFinish: () => void;
}) {
  const answeredCount = questions.filter((q) => answers[q.id]).length;
  const allAnswered = answeredCount === questions.length;

  return (
    <div className="space-y-10">
      <header>
        <h2 className="font-display text-2xl text-ink-900">Auto-évaluation par objectif</h2>
        <p className="mt-2 text-ink-600">{answeredCount} / {questions.length} questions répondues</p>
      </header>

      {objectives.map((o) => (
        <section key={o.id} className="space-y-5">
          <div>
            <p className="eyebrow">{o.code}</p>
            <h3 className="font-display text-xl text-ink-900">{o.title}</h3>
            <p className="text-sm text-ink-600 mt-1">{o.description}</p>
          </div>

          {questions.filter((q) => q.objectiveId === o.id).map((q) => (
            <fieldset key={q.id} className="card p-5 space-y-3">
              <legend className="font-medium text-ink-900">{q.label}</legend>
              <div className="grid gap-2 sm:grid-cols-2">
                {q.options.map((opt) => {
                  const selected = answers[q.id] === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => onAnswer(q.id, opt.value)}
                      aria-pressed={selected}
                      className={`text-left px-4 py-2.5 rounded-lg border text-sm transition ${selected ? "border-brand-600 bg-brand-50 text-ink-900" : "border-cloud-200 hover:border-cloud-300"}`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
              {q.evidenceExpected && (
                <p className="text-xs text-ink-600">Preuve attendue : <span className="text-ink-700">{q.evidenceExpected}</span> <span className="text-ink-600">(dépôt disponible dans une prochaine version)</span></p>
              )}
            </fieldset>
          ))}
        </section>
      ))}

      <Disclaimer>Ce test mesure votre <strong>complétude</strong> (questions répondues), pas votre conformité réelle. Aucune réponse ne fait l'objet d'un verdict légal.</Disclaimer>

      <div className="flex justify-between">
        <button type="button" className="btn-secondary" onClick={onBack}>Retour</button>
        <button type="button" className="btn-primary" disabled={!allAnswered} onClick={onFinish}>Voir mon résultat</button>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: brancher dans `DiagnosticWizard.tsx`**

Remplacer le bloc placeholder `s.step === "assessment"` par :
```tsx
      {s.step === "assessment" && (
        <AssessmentStep
          answers={s.answers}
          onAnswer={s.setAnswer}
          onBack={() => s.setStep("eligibility")}
          onFinish={() => s.setStep("result")}
        />
      )}
```
Et ajouter l'import en haut :
```tsx
import { AssessmentStep } from "./AssessmentStep";
```

- [ ] **Step 3: vérifier**

Run: `npm run build`
Expected: OK.
Preview : l'écran 2 liste les 3 objectifs et leurs questions ; le compteur progresse ; « Voir mon résultat » s'active une fois tout répondu et passe à l'écran 3 (placeholder).

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "feat: écran d'auto-évaluation (questionnaire par objectif)"
```

---

## Task 6: Écran 3 — résultat (jauge, détail, plan d'action) + capture email stub

**Files:**
- Create: `components/diagnostic/ScoreGauge.tsx`
- Create: `components/diagnostic/ResultStep.tsx`
- Create: `components/diagnostic/EmailCapture.tsx`
- Create: `app/api/lead/route.ts`
- Modify: `components/diagnostic/DiagnosticWizard.tsx` (brancher l'écran 3)

**Interfaces:**
- Consumes: `computeScore`, `evaluateEligibility`, `objectives`, `questions`, état du hook.
- Produces:
  - `<ScoreGauge value={number} />` (0..100, sobre, sans glow).
  - `<ResultStep />` qui calcule `computeScore(objectives, questions, answers)` et l'affiche; expose un point d'accroche pour le bouton PDF (ajouté en Task 7) via prop `onDownloadPdf?`.
  - `POST /api/lead` : `{ email, consent }` → log serveur, `{ ok: true }`. Aucun envoi, aucun stockage externe.

- [ ] **Step 1: `components/diagnostic/ScoreGauge.tsx`**

```tsx
export function ScoreGauge({ value }: { value: number }) {
  const pct = Math.max(0, Math.min(100, value));
  // Couleur sobre dérivée du niveau — pas de glow.
  const tone = pct >= 75 ? "text-positive-600" : pct >= 40 ? "text-brand-600" : "text-warn-600";
  return (
    <div className="flex items-center gap-5">
      <div className="relative h-28 w-28">
        <svg viewBox="0 0 36 36" className="h-28 w-28 -rotate-90">
          <circle cx="18" cy="18" r="15.5" fill="none" stroke="#E4E7EE" strokeWidth="3" />
          <circle cx="18" cy="18" r="15.5" fill="none" stroke="currentColor" strokeWidth="3"
            className={tone} strokeDasharray={`${(pct / 100) * 97.4} 97.4`} strokeLinecap="round" />
        </svg>
        <div className="absolute inset-0 grid place-items-center">
          <span className="font-display text-2xl text-ink-900">{pct}</span>
        </div>
      </div>
      <div>
        <p className="font-medium text-ink-900">Score de préparation</p>
        <p className="text-sm text-ink-600 max-w-xs">Mesure votre complétude, pas votre conformité.</p>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: `components/diagnostic/EmailCapture.tsx` (optionnel, non bloquant)**

```tsx
"use client";
import { useState } from "react";

export function EmailCapture() {
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [done, setDone] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!email || !consent) return;
    await fetch("/api/lead", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, consent }),
    });
    setDone(true);
  }

  if (done) return <p className="text-sm text-positive-700">Merci — nous avons bien noté votre email.</p>;

  return (
    <form onSubmit={submit} className="card p-5 space-y-3">
      <p className="font-medium text-ink-900">Recevoir un suivi (optionnel)</p>
      <input
        type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
        placeholder="vous@organisation.fr"
        className="w-full px-4 py-2.5 rounded-lg border border-cloud-300 focus:outline-none focus:border-brand-600"
      />
      <label className="flex items-start gap-2 text-sm text-ink-600">
        <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-1" />
        <span>J'accepte d'être recontacté au sujet de ma préparation NIS2. Aucune réponse du test n'est transmise.</span>
      </label>
      <button type="submit" className="btn-secondary" disabled={!email || !consent}>Envoyer</button>
    </form>
  );
}
```

- [ ] **Step 3: `app/api/lead/route.ts` (stub)**

```ts
import { NextResponse } from "next/server";

// Stub Phase 1 : log seulement. À brancher CRM/email en Phase 2.
// Aucune réponse du test, aucune PII en dehors de l'email volontairement saisi.
export async function POST(req: Request) {
  try {
    const { email, consent } = await req.json();
    if (!email || consent !== true) {
      return NextResponse.json({ ok: false, error: "email et consentement requis" }, { status: 400 });
    }
    console.log("[lead]", { email, at: new Date().toISOString() });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
}
```

- [ ] **Step 4: `components/diagnostic/ResultStep.tsx`**

```tsx
"use client";
import { objectives, questions } from "@/content/recyf";
import { computeScore } from "@/lib/scoring";
import { evaluateEligibility } from "@/lib/eligibility";
import { ScoreGauge } from "./ScoreGauge";
import { EmailCapture } from "./EmailCapture";
import { Disclaimer } from "./Disclaimer";
import type { Answers, EligibilityAnswers } from "@/lib/types";

export function ResultStep({
  answers, eligAnswers, onBack, onReset, onDownloadPdf,
}: {
  answers: Answers;
  eligAnswers: EligibilityAnswers;
  onBack: () => void;
  onReset: () => void;
  onDownloadPdf?: () => void;
}) {
  const score = computeScore(objectives, questions, answers);
  const eligibility = evaluateEligibility(eligAnswers);

  return (
    <div className="space-y-10">
      <header className="space-y-2">
        <h2 className="font-display text-2xl text-ink-900">Votre rapport de préparation</h2>
        <p className="text-ink-600">Statut d'assujettissement : <strong className="text-ink-900">{eligibility.status === "likely_subject" ? "probablement concerné" : "à vérifier"}</strong> (indicatif).</p>
      </header>

      <div className="card p-6"><ScoreGauge value={score.global} /></div>

      <section className="space-y-3">
        <h3 className="font-display text-xl text-ink-900">Détail par objectif</h3>
        {score.perObjective.map((o) => (
          <div key={o.objectiveId} className="space-y-1.5">
            <div className="flex justify-between text-sm">
              <span className="text-ink-900">{o.code} — {o.title}</span>
              <span className="text-ink-600">{Math.round(o.completeness * 100)} %</span>
            </div>
            <div className="h-2 rounded-full bg-cloud-200 overflow-hidden">
              <div className="h-full bg-brand-500" style={{ width: `${Math.round(o.completeness * 100)}%` }} />
            </div>
          </div>
        ))}
      </section>

      <section className="space-y-3">
        <h3 className="font-display text-xl text-ink-900">Plan d'action priorisé</h3>
        {score.actionItems.length === 0 ? (
          <p className="text-ink-600">Aucune action prioritaire détectée sur le périmètre testé.</p>
        ) : (
          <ol className="space-y-3">
            {score.actionItems.map((a) => (
              <li key={a.questionId} className="card p-4">
                <p className="font-medium text-ink-900">{a.missing}</p>
                <p className="text-sm text-ink-600 mt-1">Objectif : {a.objectiveTitle}{a.evidenceExpected ? ` · Preuve attendue : ${a.evidenceExpected}` : ""}</p>
                <p className="text-sm text-brand-600 mt-1">Document à générer : {a.relatedDocuments.map((d) => d.title).join(", ")}</p>
              </li>
            ))}
          </ol>
        )}
      </section>

      <Disclaimer>Ce rapport mesure la <strong>complétude</strong> de votre préparation. Il ne certifie pas la conformité NIS2 et ne remplace ni un audit ni l'appréciation de l'ANSSI. Les documents générés (prochaine étape) sont des brouillons à relire et valider.</Disclaimer>

      <EmailCapture />

      <div className="flex flex-wrap justify-between gap-3">
        <button type="button" className="btn-secondary" onClick={onBack}>Retour</button>
        <div className="flex gap-3">
          <button type="button" className="btn-secondary" onClick={onReset}>Recommencer</button>
          {onDownloadPdf && <button type="button" className="btn-primary" onClick={onDownloadPdf}>Télécharger le rapport (PDF)</button>}
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 5: brancher dans `DiagnosticWizard.tsx`**

Ajouter l'import :
```tsx
import { ResultStep } from "./ResultStep";
```
Remplacer le placeholder `s.step === "result"` par :
```tsx
      {s.step === "result" && (
        <ResultStep
          answers={s.answers}
          eligAnswers={s.eligAnswers}
          onBack={() => s.setStep("assessment")}
          onReset={() => { s.reset(); }}
        />
      )}
```

- [ ] **Step 6: vérifier**

Run: `npm run build`
Expected: OK.
Preview : parcours complet → l'écran résultat montre la jauge, le détail par objectif (barres), le plan d'action avec « Document à générer », le disclaimer, le bloc email optionnel. Soumettre un email + consentement renvoie « Merci ». Vérifier l'absence du bouton PDF (ajouté en Task 7).

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "feat: écran résultat (jauge, détail par objectif, plan d'action) + capture email stub"
```

---

## Task 7: Export PDF du rapport

**Files:**
- Create: `components/pdf/ReportDocument.tsx`
- Create: `lib/downloadReport.ts`
- Modify: `components/diagnostic/DiagnosticWizard.tsx` (passer `onDownloadPdf` au `ResultStep`)

**Interfaces:**
- Consumes: `ScoreResult` (de `computeScore`), `EligibilityResult`, `siteConfig`.
- Produces:
  - `ReportDocument({ score, eligibility, date }): JSX` — document `@react-pdf/renderer`.
  - `downloadReport(args): Promise<void>` — génère le blob PDF côté client et déclenche le téléchargement `ardentis-rapport-nis2.pdf`.

- [ ] **Step 1: `components/pdf/ReportDocument.tsx`**

```tsx
import { Document, Page, Text, View, StyleSheet } from "@react-pdf/renderer";
import { siteConfig } from "@/lib/siteConfig";
import type { ScoreResult, EligibilityResult } from "@/lib/types";

const s = StyleSheet.create({
  page: { padding: 40, fontSize: 10, color: "#0E1626", fontFamily: "Helvetica" },
  brand: { fontSize: 9, color: "#475569", textTransform: "uppercase", letterSpacing: 1 },
  h1: { fontSize: 20, marginTop: 6, marginBottom: 2, fontFamily: "Times-Roman" },
  meta: { color: "#475569", marginBottom: 16 },
  scoreBox: { borderWidth: 1, borderColor: "#E4E7EE", borderRadius: 6, padding: 14, marginBottom: 18 },
  scoreNum: { fontSize: 28, fontFamily: "Times-Roman" },
  h2: { fontSize: 13, marginTop: 14, marginBottom: 6, fontFamily: "Times-Roman" },
  row: { flexDirection: "row", justifyContent: "space-between", marginBottom: 4 },
  item: { borderWidth: 1, borderColor: "#E4E7EE", borderRadius: 4, padding: 8, marginBottom: 6 },
  doc: { color: "#1E3A5F", marginTop: 2 },
  disc: { marginTop: 18, padding: 10, backgroundColor: "#F7F8FA", borderWidth: 1, borderColor: "#E4E7EE", borderRadius: 4, color: "#475569" },
});

export function ReportDocument({ score, eligibility, date }: { score: ScoreResult; eligibility: EligibilityResult; date: string }) {
  return (
    <Document>
      <Page size="A4" style={s.page}>
        <Text style={s.brand}>{siteConfig.name} · Rapport de préparation NIS2</Text>
        <Text style={s.h1}>Rapport de préparation NIS2 / ReCyF</Text>
        <Text style={s.meta}>Généré le {date} · Statut d'assujettissement (indicatif) : {eligibility.status === "likely_subject" ? "probablement concerné" : "à vérifier"}</Text>

        <View style={s.scoreBox}>
          <Text>Score de préparation (complétude)</Text>
          <Text style={s.scoreNum}>{score.global} / 100</Text>
        </View>

        <Text style={s.h2}>Détail par objectif</Text>
        {score.perObjective.map((o) => (
          <View key={o.objectiveId} style={s.row}>
            <Text>{o.code} — {o.title}</Text>
            <Text>{Math.round(o.completeness * 100)} %</Text>
          </View>
        ))}

        <Text style={s.h2}>Plan d'action priorisé</Text>
        {score.actionItems.length === 0 ? (
          <Text>Aucune action prioritaire sur le périmètre testé.</Text>
        ) : score.actionItems.map((a) => (
          <View key={a.questionId} style={s.item}>
            <Text>{a.missing}</Text>
            <Text style={{ color: "#475569", marginTop: 2 }}>Objectif : {a.objectiveTitle}{a.evidenceExpected ? ` · Preuve attendue : ${a.evidenceExpected}` : ""}</Text>
            <Text style={s.doc}>Document à générer : {a.relatedDocuments.map((d) => d.title).join(", ")}</Text>
          </View>
        ))}

        <Text style={s.disc}>
          Ce rapport mesure la complétude de votre préparation NIS2/ReCyF. Il ne certifie pas la conformité et ne remplace ni un audit ni l'appréciation de l'ANSSI. Contenu de test basé sur un jeu d'exemple. Les documents générés ultérieurement sont des brouillons à relire et valider par un humain.
        </Text>
      </Page>
    </Document>
  );
}
```

- [ ] **Step 2: `lib/downloadReport.ts`**

```ts
import { pdf } from "@react-pdf/renderer";
import { ReportDocument } from "@/components/pdf/ReportDocument";
import type { ScoreResult, EligibilityResult } from "@/lib/types";

export async function downloadReport(args: { score: ScoreResult; eligibility: EligibilityResult }) {
  const date = new Date().toLocaleDateString("fr-FR");
  const blob = await pdf(
    ReportDocument({ score: args.score, eligibility: args.eligibility, date })
  ).toBlob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "ardentis-rapport-nis2.pdf";
  a.click();
  URL.revokeObjectURL(url);
}
```

- [ ] **Step 3: brancher le bouton PDF dans le wizard**

Dans `DiagnosticWizard.tsx`, importer ce qu'il faut en haut :
```tsx
import { computeScore } from "@/lib/scoring";
import { evaluateEligibility } from "@/lib/eligibility";
import { objectives, questions } from "@/content/recyf";
import { downloadReport } from "@/lib/downloadReport";
```
Puis modifier le bloc `result` pour passer `onDownloadPdf` :
```tsx
      {s.step === "result" && (
        <ResultStep
          answers={s.answers}
          eligAnswers={s.eligAnswers}
          onBack={() => s.setStep("assessment")}
          onReset={() => { s.reset(); }}
          onDownloadPdf={() =>
            downloadReport({
              score: computeScore(objectives, questions, s.answers),
              eligibility: evaluateEligibility(s.eligAnswers),
            })
          }
        />
      )}
```

- [ ] **Step 4: vérifier**

Run: `npm run build`
Expected: OK (note : `@react-pdf/renderer` est importé dans un composant client uniquement — pas d'usage serveur).
Preview : faire le parcours complet, cliquer « Télécharger le rapport (PDF) » → un fichier `ardentis-rapport-nis2.pdf` se télécharge, contenant marque, score, détail par objectif, plan d'action avec documents à générer, et disclaimers. Vérifier que le PDF ne contient aucun verdict « conforme ».

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat: export PDF du rapport de préparation (react-pdf, client)"
```

---

## Self-Review (effectuée)

- **Couverture spec :** assujettissement (Task 4) · auto-évaluation pilotée par données SAMPLE (Tasks 2, 5) · scoring complétude pondérée + plan d'action avec documents liés (Task 3, 6) · jauge & détail par objectif (Task 6) · export PDF (Task 7) · disclaimers partout (Tasks 4-7) · pas de PII dans l'URL / email optionnel consenti (Tasks 4, 6) · marque via siteConfig (Task 1) · vocabulaire « complétude », test anti-« conforme » (Task 3) · design sobre repris de la landing (Task 1). ✅
- **Placeholders :** les blocs « ajouté en Task N » du wizard sont des états intermédiaires explicitement remplacés aux Tasks 5-6, pas des TODO résiduels. Aucun autre placeholder.
- **Cohérence des types :** `Answers`/`EligibilityAnswers` (Record<string,string>), `computeScore(objectives, questions, answers)`, `evaluateEligibility(answers)`, `ScoreResult`/`EligibilityResult`, `relatedDocuments` — signatures identiques de la définition (Tasks 2-3) à la consommation (Tasks 6-7). ✅
