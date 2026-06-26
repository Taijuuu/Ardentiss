# Phase 1 — Test de conformité NIS2 → rapport PDF (Ardentis)

**Date :** 2026-06-26
**Statut :** Design validé
**Périmètre :** Phase 1 uniquement (le test, sans login). Phases 2-4 hors scope.

---

## 1. Intention

Premier module du produit Ardentis : un **test de conformité NIS2 / ReCyF** que
le visiteur fait **sans compte**. Il produit un **score de complétude** (par
objectif + global) et un **plan d'action priorisé**, le tout exportable en
**PDF**.

Cadrage de valeur (décidé avec l'utilisateur) : le test n'est pas une fin en soi.
C'est l'étape qui dit *« voilà ce qu'il te manque pour être conforme »*, et qui
**pointe déjà vers les documents** qui prouveront chaque objectif en cas d'audit
(la génération réelle de ces documents = Phase 3). Le test pourra être
simplifié/retiré plus tard sans casser le reste, car le moteur est piloté par
données.

### Garde-fous non négociables (du brief)
- **Ne jamais inventer de contenu ReCyF.** Le contenu réglementaire = des
  **données** séparées du code, et en Phase 1 c'est un jeu **`SAMPLE` clairement
  marqué « À REMPLACER »**.
- **Aucun verdict de conformité.** Toujours afficher « score de
  préparation / complétude », jamais « vous êtes conforme ». Disclaimers visibles :
  l'app ne certifie pas, seul un auditeur / l'ANSSI tranche.
- **Nom de marque jamais en dur** → un seul `siteConfig`.
- **RGPD :** pas de PII dans l'URL ; capture email optionnelle et consentie.

---

## 2. Architecture

- **App séparée** `ardentis-app` (distincte de la landing `nis2-audit-pack`).
- **Stack :** Next.js 14 (App Router) + TypeScript + Tailwind CSS 3.
- **Design system :** mêmes tokens que la landing — Source Serif 4 (titres) +
  Inter (corps), esthétique sobre cabinet de conseil / éditeur de sécurité.
  **Zéro violet électrique / glow / « look IA »** (préférence utilisateur
  explicite). Ce design system override la palette violette du CLAUDE.md global.
- **Pas de Supabase ni Stripe en Phase 1.** L'état du test vit **côté client**
  (React state + persistance `localStorage` pour survivre à un refresh). La
  navigation vers le résultat ne met **aucune PII ni réponse dans l'URL**.
- **PDF :** `@react-pdf/renderer` (génération client, vrai fichier téléchargeable,
  serverless, mise en page maîtrisée). Migration vers PDF serveur prévue quand le
  dossier consolidé (Phase 4) l'exigera — hors scope ici.

### Arborescence cible (Phase 1)
```
ardentis-app/
  app/
    layout.tsx              # polices, métadonnées, <html lang="fr">
    globals.css             # design tokens (repris de la landing)
    page.tsx                # redirige/oriente vers /diagnostic (accueil minimal)
    diagnostic/
      page.tsx              # hôte du wizard (assujettissement → éval → résultat)
  components/
    diagnostic/             # écrans + composants du wizard
    pdf/                    # document react-pdf du rapport
    ui/                     # primitives partagées (boutons, jauge, disclaimer)
  content/recyf/            # ⚠ CONTENU D'EXEMPLE — DONNÉES, séparé du code
    eligibility.ts          # questions d'assujettissement (SAMPLE)
    objectives.ts           # objectifs ReCyF + pondération + relatedDocuments (SAMPLE)
    questions.ts            # questions par objectif (SAMPLE)
    index.ts                # agrégation + flag SAMPLE
  lib/
    types.ts                # types du moteur (objectifs, questions, réponses, score)
    scoring.ts              # calcul de complétude — fonction PURE, testée (TDD)
    siteConfig.ts           # marque (source unique)
  lib/__tests__/scoring.test.ts
```

---

## 3. Modèle de contenu (données SAMPLE)

> Tous les enregistrements ci-dessous sont des **exemples** marqués
> `SAMPLE: true`. Ils seront remplacés par le contenu ReCyF réel validé sans
> modifier le code.

### Question d'assujettissement (`EligibilityQuestion`)
```ts
{
  id: string;
  label: string;
  type: "single" | "multiple";
  options: { value: string; label: string }[];
  // logique de filtrage interprétée par le moteur (secteur, taille, etc.)
}
```

### Objectif (`Objective`)
```ts
{
  id: string;                 // ex. "OBJ-1"
  code: string;               // référence ReCyF affichée
  title: string;
  weight: number;             // pondération dans le score global
  relatedDocuments: {         // PONT vers la Phase 3
    id: string;
    title: string;            // ex. "Politique de sécurité des SI (PSSI)"
  }[];
  isSample: true;
}
```

### Question (`Question`)
```ts
{
  id: string;
  objectiveId: string;
  label: string;
  helpText?: string;
  type: "yesno" | "single" | "maturity"; // maturity = échelle 0..4
  options?: { value: string; label: string; completeness: number }[]; // 0..1
  evidenceExpected?: string;  // libellé de la preuve attendue (affiché, pas d'upload en P1)
  isSample: true;
}
```

Jeu SAMPLE : **3-5 objectifs**, 2-4 questions chacun, 1-2 documents liés par
objectif. Chaque fichier porte un bandeau commentaire
`⚠ CONTENU D'EXEMPLE — À REMPLACER PAR LE CONTENU ReCyF VALIDÉ`.

---

## 4. Parcours utilisateur (`/diagnostic`)

Wizard à **3 étapes**, état conservé côté client :

1. **Assujettissement** — quelques questions de filtrage (secteur, taille,
   nature de l'entité). Sortie : **statut indicatif** (« probablement concerné
   par NIS2 / à vérifier »), accompagné d'un disclaimer *statut indicatif, pas un
   verdict légal*. N'empêche jamais de continuer le test.

2. **Auto-évaluation** — questionnaire objectif par objectif. Types de réponse :
   oui/non, choix unique, échelle de maturité (0-4). L'**upload de preuve est
   hors Phase 1** : la preuve attendue est seulement **affichée** et reportée
   dans le plan d'action. Progression visible (objectif n/N), réponses
   persistées.

3. **Résultat** — voir §5.

Aucune réponse ni email ne transite par l'URL entre les étapes.

---

## 5. Scoring & résultat

### Scoring (`lib/scoring.ts`) — fonction pure, **développée en TDD**
- Pour chaque objectif : complétude = moyenne (pondérée si besoin) des
  `completeness` des réponses de ses questions (0..1).
- Score global = somme pondérée des complétudes d'objectifs par `weight`,
  normalisée en 0-100.
- Sortie structurée : `{ global: number, perObjective: {...}, actionItems: [...] }`.
- **Vocabulaire imposé :** « complétude / préparation ». Aucune chaîne du type
  « conforme » dans la sortie.

### Plan d'action priorisé
- Pour chaque question non satisfaite (completeness < seuil), un `actionItem` :
  objectif concerné, ce qui manque, **criticité** (dérivée du poids de
  l'objectif), et **document(s) à générer** (`relatedDocuments`) — le pont
  Phase 3.
- Trié par criticité décroissante.

### Page résultat (UI)
- Jauge de **complétude globale** (sobre, pas de glow) + libellé clair.
- Détail **par objectif** (barre + statut).
- **Plan d'action** priorisé avec les documents à produire.
- Disclaimers bien visibles.
- **Bouton « Télécharger le rapport (PDF) »**.
- **Capture email optionnelle** (champ + case de consentement), **non
  bloquante** : un endpoint stub `POST /api/lead` *logge* (aucun envoi, aucun
  service externe). Le rapport est accessible sans email.

### PDF (`components/pdf/`)
- Document `@react-pdf/renderer` reprenant : en-tête marque (`siteConfig`),
  date, statut d'assujettissement, score global, détail par objectif, plan
  d'action avec documents à produire, **disclaimers**, références ReCyF.
- Généré et téléchargé côté client.

---

## 6. Tests

- **TDD obligatoire sur `lib/scoring.ts`** (logique critique et pure) :
  complétude par objectif, score global pondéré, génération/tri des actionItems,
  absence du mot « conforme » dans la sortie.
- Le wizard et le PDF sont validés visuellement (preview), pas de sur-test UI.

---

## 7. Hors périmètre Phase 1 (prévu pour extension, NON construit)

Comptes & rôles, Stripe, RLS/Supabase, génération réelle de documents (Phase 3),
coffre à preuves & upload de fichiers, tableau de bord readiness persistant,
envoi d'email, dossier d'audit consolidé. Le modèle de données et les
`relatedDocuments` sont conçus pour s'y brancher sans réécriture.

---

## 8. Critères d'acceptation (Phase 1)

1. Un visiteur fait le test **sans compte** : assujettissement → auto-évaluation
   → résultat.
2. Il obtient un **score de complétude** (global + par objectif) et un **plan
   d'action priorisé** indiquant les **documents à générer**.
3. Il **télécharge un rapport PDF** propre, marqué, avec disclaimers.
4. **Aucun verdict de conformité** nulle part ; vocabulaire « complétude /
   préparation » respecté.
5. Le **contenu ReCyF est en données `SAMPLE` marquées**, remplaçable sans
   toucher au code.
6. **Aucune PII dans l'URL** ; capture email optionnelle et consentie.
7. Esthétique **sobre**, alignée sur la landing, sans violet/glow.
8. `lib/scoring.ts` couvert par des **tests unitaires** verts.
