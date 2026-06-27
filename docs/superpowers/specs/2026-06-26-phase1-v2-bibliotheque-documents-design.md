# Phase 1 v2 — Bibliothèque de documents NIS2 + génération (Ardentis)

**Date :** 2026-06-26
**Statut :** Design validé
**Remplace :** la Phase 1 v1 (test → score), jugée insuffisante. Le produit est un
**générateur de documents NIS2 rangés par domaine**, pas un questionnaire à score.
**Périmètre :** Phase 1 v2 uniquement. Phases 2-4 (comptes/Stripe, exports groupés,
coffre à preuves) hors scope.

---

## 1. Intention

L'utilisateur renseigne **une fois** son entreprise (intake) → l'app **génère les
documents NIS2 le concernant**, **rangés par domaine** → il les **relit / édite /
versionne / valide** et les **télécharge** (PDF + DOCX, à l'unité). Le tableau de
bord de **complétude** (générés / validés / manquants) remplace le « score ».

### Décisions de cadrage (validées avec l'utilisateur)
- **On fait évoluer `ardentis-app`** (pas de projet neuf) : réutilise `siteConfig`,
  design system, `Stepper`, `Disclaimer`, pattern d'état wizard, pattern react-pdf,
  logique d'assujettissement. Le flux test→score v1 est superseded (voir §9).
- **Génération sans IA** : fusion déterministe modèle SAMPLE + variables d'intake.
  La couche IA se branchera par-dessus plus tard sans rework.
- **Local, sans backend** : intake + documents persistés en `localStorage`, une
  seule org implicite, pas d'auth. Supabase/Stripe arrivent en Phase 2.
- **Nouvelle dépendance unique : `docx`** (PDF déjà couvert par react-pdf).

### Garde-fous non négociables
- **Le catalogue (§3) est exact et vérifié** — implémenté tel quel (données).
- **Ne jamais inventer le contenu réglementaire des modèles.** Les corps de modèles
  sont des **squelettes structurels + placeholders**, explicitement marqués
  `⚠ SAMPLE — à remplacer`. Aucune affirmation réglementaire en dur.
- **Aucun verdict de conformité.** Toujours « complétude » / « brouillon à valider ».
  Disclaimers visibles ; référence de l'article NIS2 affichée sur chaque document.
- **Marque jamais en dur** → `siteConfig`. **Pas de PII dans l'URL.**

---

## 2. Architecture

- **Stack :** Next.js 14 (App Router) + TypeScript + Tailwind 3 (existant). Tout
  **client-side** : génération, édition, export (DOCX via `docx`, PDF via react-pdf)
  produisent des Blobs dans le navigateur. **Aucune route API** nécessaire en Phase 1.
- **Design :** tokens sobres existants (ink / cloud / brand acier / positive / warn),
  Source Serif 4 + Inter. Zéro violet/glow.
- **Persistance :** `localStorage` (clé `ardentis-store-v2`), via un store client.

### Routes
```
/                 accueil reformulé (« générez vos documents NIS2 »)
/intake           collecte guidée (wizard) — pré-remplit les documents
/bibliotheque     les 15 domaines, leurs documents + statuts + résumé de complétude
/documents/[id]   page document : aperçu, éditeur, versions, statut, export PDF/DOCX
```

### Arborescence cible (ajouts / modifs)
```
content/catalogue/
  domains.ts              # 15 domaines (données, exact §3)
  documentTypes.ts        # tous les documents énumérés (~50) (données, exact §3)
  index.ts
  __tests__/catalogue.test.ts
content/templates/
  skeletons.ts            # 6 squelettes par `type` (données SAMPLE)
  overrides.ts            # 3-4 modèles emblématiques plus riches (SAMPLE)
  buildTemplate.ts        # compose un modèle depuis le squelette + le documentType
  __tests__/templates.test.ts
lib/
  types.ts                # (étendu) Domain, DocumentType, Template, Section, Intake, GeneratedDocument…
  generate.ts             # generateDocument(documentType, intake) — pur, testé (TDD)
  store.ts                # state localStorage : intake + documents + versions + statuts
  intakeSchema.ts         # champs d'intake (données)
  exportDocx.ts           # sections -> Blob DOCX (lib `docx`)
  siteConfig.ts           # (existant)
app/intake/page.tsx · app/bibliotheque/page.tsx · app/documents/[id]/page.tsx
components/intake/*        # wizard d'intake (réutilise Stepper/Disclaimer)
components/library/*       # vue par domaine, cartes document, badges, complétude
components/document/*      # éditeur de sections, barre d'actions, bandeau brouillon
components/pdf/DocumentPDF.tsx   # rendu PDF générique d'un document (sections)
```

---

## 3. CATALOGUE (données exactes — implémenté tel quel)

**15 domaines**, **~50 documents** (le brief dit « ≈ 35 » mais sa liste énumérée en
compte ~52 : **la liste fait foi**, pas le chiffre). Chaque `DocumentType` : `id`,
`domainId`, `title`, `type` ∈ {politique, procédure, plan, registre, notification,
formulaire}, `articleRef`, `mandatory` (bool). Liste complète (du brief §2) :

1. **Gouvernance & pilotage** (art. 20) — PSSI*(21.2.a)* · Approbation direction*(20.1)* · Rôles & responsabilités · Plan de formation & sensibilisation*(21.2.g)* · CR de revue de direction*(21.2.f)* — tous obligatoires
2. **Analyse & gestion des risques** (21.1, 21.2.a) — Méthodologie (EBIOS RM) · Cartographie/évaluation des risques · Plan de traitement · Rapport d'évaluation & traitement*(21.3)* — obligatoires
3. **Gestion des actifs** (21.2.i) — Procédure de gestion des actifs · Inventaire/cartographie SI — obligatoires
4. **Contrôle d'accès, identités & RH** (21.2.i, 21.2.j) — Politique de contrôle d'accès · Politique d'authentification (MFA) · Politique sécurité RH — obligatoires
5. **Cyberhygiène & exploitation** (21.2.g) — Politique de sécurité des TI (obligatoire) · Politique de gestion des changements (recommandé)
6. **Cryptographie** (21.2.h) — Politique chiffrement / gestion des clés — obligatoire
7. **Communications sécurisées** (21.2.j) — Politique de transfert des informations · Politique de communication sécurisée — obligatoires
8. **Développement, acquisition & maintenance** (21.2.e) — Politique de développement sécurisé · Spécification d'exigences de sécurité (acquisition) — obligatoires
9. **Gestion des incidents** (21.2.b) — Procédure de gestion des incidents · Journal/registre des incidents — obligatoires
10. **Notification réglementaire** (art. 23) — Alerte précoce (24 h) · Notification (72 h) · Rapport intermédiaire · Rapport final (1 mois) · Rapport d'avancement · Notification aux usagers — obligatoires (type `notification`)
11. **Continuité & gestion de crise** (21.2.c) — PCA · PRA · Politique de sauvegarde (+ tests de restauration) · Plan de gestion de crise — obligatoires
12. **Chaîne d'approvisionnement / fournisseurs** (21.2.d, 21.3) — Politique fournisseurs/tiers · Clauses de sécurité contractuelles · Registre/cartographie des fournisseurs critiques · NDA — obligatoires
13. **Évaluation de l'efficacité & audit** (21.2.f) — Méthodologie de mesure · Rapport de mesure · Procédure d'audit interne · Liste de contrôle d'audit · Rapport d'audit interne · Procédure de revue de direction — obligatoires
14. **Actions correctives** (21.4) — Procédure d'action corrective · Formulaire d'actions correctives — obligatoires
15. **Documents recommandés** — Classification des informations · Appareils mobiles/télétravail · BYOD · Élimination/destruction des supports · Zones sécurisées · Bureau propre/écran vide · Sécurité opérationnelle du SI — tous **recommandés**

> Le distinguo **obligatoire / recommandé** est un **badge** visible en UI, et le
> résumé de complétude peut filtrer « obligatoires seulement ».
> Source de vérité unique : `content/catalogue/documentTypes.ts`. Le décompte exact
> est figé par le test d'intégrité (présence de chaque document énuméré), pas par
> une constante en dur.

---

## 4. Modèles SAMPLE (données, bornés, DRY)

- **`Section`** = `{ heading: string; body: string }`. Un **`Template`** = `Section[]`.
- **6 squelettes par `type`** (`skeletons.ts`), chacun une liste de sections
  génériques avec placeholders `{{variable}}` et un bandeau SAMPLE. Exemple
  *politique* : Objet · Périmètre · Référence réglementaire (NIS2 {{article}}) ·
  Rôles & responsabilités · Règles · Révision. Exemple *notification* : champs de la
  cinétique (date/heure de détection, nature, impact, mesures). Exemple *registre* :
  intro + en-têtes de colonnes attendues. Etc.
- **`overrides.ts`** : 3-4 documents emblématiques (PSSI, Journal des incidents,
  Notification 72 h, Politique de sauvegarde) avec un squelette plus riche, à titre
  d'exemple — toujours SAMPLE.
- **`buildTemplate(documentType): Template`** : renvoie l'override s'il existe, sinon
  compose le squelette du `type` du document en injectant titre + `articleRef`.
- **Règle :** aucun corps ne contient d'affirmation réglementaire « dure ». Tout est
  structure + placeholder + marqueur SAMPLE. Remplaçable sans toucher au code.

---

## 5. Intake (collecte) — `/intake`

- Champs (données, `intakeSchema.ts`) regroupés par étape : **identité** (raison
  sociale, forme juridique, secteur, taille), **assujettissement** (réutilise la
  logique v1, statut indicatif), **périmètre/SI** (description courte), **contacts**
  (RSSI, CSIRT/ANSSI), **fournisseurs critiques** (liste libre), **mesures déjà en
  place** (cases à cocher).
- Wizard réutilisant `Stepper` + `Disclaimer` + un hook d'état (évolution de l'actuel
  `useDiagnosticState` → `store`). **Sauvegardé, modifiable, re-déclenchable** :
  rééditer l'intake permet de **régénérer** les documents.
- Les valeurs alimentent les variables de génération (`{{raison_sociale}}`, etc.).
- Aucune réponse/PII dans l'URL.

---

## 6. Génération — fusion déterministe

- **`generateDocument(documentType, intake): Section[]`** (`lib/generate.ts`,
  **fonction pure, TDD**) : prend `buildTemplate(documentType)` et remplace chaque
  `{{variable}}` par la valeur d'intake correspondante ; une variable sans valeur
  devient un marqueur visible `[À COMPLÉTER : libellé]` (jamais une chaîne vide
  trompeuse). Conserve les bandeaux SAMPLE.
- **Unitaire** (depuis la page document) et **batch « Tout générer »** (depuis la
  bibliothèque, sur les documents applicables = tous en Phase 1).
- Génère un `GeneratedDocument` { documentTypeId, sections, version, status } et le
  range dans le store.

---

## 7. Statuts, versionnage, édition

- **Statuts :** `a_generer` → `brouillon` (après génération) → `en_revue` → `valide`
  (transitions manuelles via la barre d'actions). Le statut pilote le badge et la
  complétude.
- **Éditeur :** sections éditables en **texte simple** (textarea par section — pas de
  dépendance rich-text, YAGNI). Sauvegarde = écrit la version courante.
- **Versionnage :** chaque sauvegarde empile un snapshot `{ version, sections, at }`
  dans le document ; historique consultable, lecture seule.
- **Bandeau** « Brouillon généré — à relire et valider » tant que `status !== valide`.

---

## 8. Export unitaire (client)

- **PDF :** `components/pdf/DocumentPDF.tsx` (react-pdf) rend les sections + en-tête au
  nom de l'org (intake) + référence NIS2 + disclaimer. `downloadPdf(doc)` → Blob.
- **DOCX :** `lib/exportDocx.ts` via `docx` : titres de section + corps → `Blob`,
  même en-tête/disclaimer. `downloadDocx(doc)`.
- Noms de fichiers dérivés de `siteConfig` + titre du document (slug).
- Exports groupés (ZIP par domaine, dossier complet, PDF consolidé) = **Phase 3**.

---

## 9. Réutilisation & retrait du v1

- **Conservé :** `siteConfig`, design (`globals.css`, `tailwind.config`), `Stepper`,
  `Disclaimer`, pattern react-pdf, logique d'assujettissement (`lib/eligibility.ts`
  + son test), le store pattern.
- **Retiré (superseded par le pivot produit) :** la route `/diagnostic` et les écrans
  score-verdict (`AssessmentStep`, `ResultStep`, `ScoreGauge`, `DiagnosticWizard`),
  `lib/scoring.ts` + tests, `content/recyf/{objectives,questions}` + test,
  `components/pdf/ReportDocument.tsx`, `lib/downloadReport.ts`, `app/api/lead`. Retrait
  assumé : le produit n'est plus un test à score (le brief v2 « remplace » le v1).
  L'historique git conserve le v1.
- L'accueil (`app/page.tsx`) est reformulé et pointe vers `/intake` puis `/bibliotheque`.

---

## 10. Tests

- **Catalogue (`catalogue.test.ts`)** : 15 domaines ; chaque `documentType.domainId`
  référence un domaine existant ; chaque domaine a ≥ 1 document ; `type` ∈ ensemble
  autorisé ; au moins les documents obligatoires du chapitre IV présents ; pas d'`id`
  dupliqué.
- **Modèles (`templates.test.ts`)** : `buildTemplate` renvoie ≥ 1 section pour chaque
  `documentType` ; chaque modèle porte un marqueur SAMPLE ; les overrides existent.
- **Génération (`generate.test.ts`, TDD)** : variables remplies depuis l'intake ;
  variable manquante → `[À COMPLÉTER : …]` ; aucune occurrence de « conforme » comme
  verdict dans la sortie ; le bandeau SAMPLE est conservé ; déterministe.
- **Store (`store.test.ts`)** : transitions de statut valides ; versionnage empile ;
  hydratation depuis un localStorage partiel ne casse pas.
- UI (intake, bibliothèque, page document, export) vérifiée en **preview**.

---

## 11. Critères d'acceptation (Phase 1 v2)

1. Les **15 domaines** et **tous les documents énumérés au §3** (~50) sont présents, **rangés par
   domaine**, avec **badge obligatoire/recommandé**.
2. Depuis une **collecte unique**, l'utilisateur **génère** un document (ou « tout
   générer »), l'**édite**, le **versionne**, le **valide**.
3. **Téléchargement à l'unité en PDF et en DOCX**, avec en-tête org + référence NIS2 +
   disclaimer ; aucun verdict « conforme ».
4. **Résumé de complétude** (générés / validés / manquants, filtre obligatoires).
5. **Contenu des modèles = données SAMPLE** marquées, remplaçable sans redéploiement
   lourd ; **catalogue exact** verrouillé par test.
6. **Pas de PII dans l'URL** ; persistance locale ; design sobre.
