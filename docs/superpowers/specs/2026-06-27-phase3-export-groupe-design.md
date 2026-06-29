# Phase 3 — Téléchargement groupé (ZIP par domaine + dossier complet) — Ardentis

**Date :** 2026-06-27
**Statut :** Design validé (délégation utilisateur — « fais ce qui te semble le mieux »)
**Périmètre :** Phase 3, volet **export groupé** uniquement. Le versionnage et le
tableau de bord de complétude étant déjà livrés en Phase 1 v2, ils sont hors scope ici.

---

## 1. Intention

Permettre à l'utilisateur de **télécharger plusieurs documents d'un coup** :
- un **domaine entier** en ZIP,
- le **dossier complet** en ZIP, contenant en plus un **PDF consolidé** (page de
  garde + sommaire + tous les documents).

Cela rend le produit « complet » côté Phase 1 : on génère, on relit, **on
récupère son dossier d'audit**. 100 % client-side, dans la continuité de la
Phase 1 v2.

### Garde-fous (inchangés)
- N'inclure que les **documents générés** (status ≠ `a_generer`).
- Disclaimers + référence article NIS2 sur chaque document ; **jamais** de verdict
  « conforme ». Le PDF consolidé porte un disclaimer global.
- Marque via `siteConfig`. Pas de PII dans l'URL (export = action client, pas de
  navigation).

---

## 2. Architecture

- **Évolution de `ardentis-app`**, tout **client-side**. Aucune route API.
- **Nouvelle dépendance unique : `jszip` (^3)** pour assembler les ZIP côté navigateur.
- Réutilise : `slug`, `triggerDownload`, `siteConfig`, le store, le catalogue, le
  pattern react-pdf.

### Fichiers
```
lib/exportPdf.ts        # (modifié) extraire buildDocumentPdfBlob(dt, doc, org): Promise<Blob>
                        #   réutilisé par l'export unitaire ET les bundles (DRY)
lib/exportBundle.ts     # bundleManifest (pur, testé) + downloadDomainZip + downloadFullDossier
lib/__tests__/exportBundle.test.ts
components/pdf/DossierPDF.tsx   # PDF consolidé (garde + sommaire + documents)
components/library/Library.tsx          # (modifié) bouton « Télécharger le dossier »
components/library/DomainSection.tsx    # (modifié) bouton « ZIP » par domaine
```

---

## 3. Cœur testable — `bundleManifest`

```ts
interface BundleEntry { path: string; documentTypeId: string; }
function bundleManifest(
  domains: Domain[], documentTypes: DocumentType[],
  documents: Record<string, GeneratedDocument>, onlyMandatory: boolean,
): BundleEntry[]
```

Règles (fonction **pure**, développée en TDD) :
- Inclut un `documentType` **seulement s'il est généré** (`documents[id]` existe et
  `status !== "a_generer"`).
- Si `onlyMandatory`, ne garde que `mandatory === true`.
- `path` = `<NN>-<domaine-slug>/<doc-slug>.pdf`, où `NN` = `domain.order` sur 2
  chiffres (`01`..`15`), `domaine-slug` = `slug(domain.title)`, `doc-slug` =
  `slug(documentType.title)`.
- Ordonné par `domain.order` puis ordre du catalogue.
- Pour un **domaine seul** : même logique restreinte à un `domainId` (les chemins
  peuvent être à plat `<doc-slug>.pdf` pour un ZIP de domaine — décision : à plat).

Tests : inclusion (généré vs non), filtre `onlyMandatory`, nommage des chemins
(zero-pad, slug), tri, cas « aucun généré » → manifeste vide.

---

## 4. Glue navigateur

- `buildDocumentPdfBlob(dt, doc, org): Promise<Blob>` (extrait de `exportPdf.ts`) —
  rend `DocumentPDF` en Blob, sans déclencher de téléchargement. L'export unitaire
  existant `downloadPdf` l'appelle puis `triggerDownload`.
- `downloadDomainZip(domain, types, documents, intake)` : pour chaque doc généré du
  domaine, `buildDocumentPdfBlob` → `zip.file(slug(title)+".pdf", blob)` ;
  `zip.generateAsync({type:"blob"})` → `triggerDownload(zip, "ardentis-<domaine>.zip")`.
  No-op si aucun doc généré.
- `downloadFullDossier(domains, documentTypes, documents, intake, onlyMandatory)` :
  - construit le manifeste ; ajoute chaque PDF au ZIP sous son `path` ;
  - génère le **PDF consolidé** via `DossierPDF` et l'ajoute à la racine sous
    `dossier-consolide.pdf` ;
  - `triggerDownload(zip, "ardentis-dossier-nis2.zip")`. No-op si manifeste vide.

---

## 5. PDF consolidé — `DossierPDF.tsx`

`@react-pdf/renderer`, `"use client"`, chargé **uniquement par import dynamique**
(comme `DocumentPDF`). Contenu :
- **Page de garde** : marque (`siteConfig.name`), « Dossier de conformité NIS2 »,
  nom de l'org (intake `raison_sociale`), date, disclaimer global (« ne certifie pas
  la conformité… brouillons à valider »).
- **Sommaire** : liste des documents inclus avec leur domaine et réf. NIS2 +
  résumé de complétude (générés / validés).
- **Corps** : pour chaque document inclus (généré, filtré), un bloc titré (titre,
  domaine, réf. NIS2) suivi de ses sections. Disclaimer « brouillon » si non validé.
- Aucune occurrence de « conforme » comme verdict.

---

## 6. UI

- `components/library/Library.tsx` : dans la zone d'actions de l'en-tête, ajouter
  **« Télécharger le dossier »** (`btn-primary`) appelant `downloadFullDossier(...,
  onlyMandatory)` — respecte le toggle « obligatoires seulement » déjà présent.
  Désactivé si aucun document généré. Indiquer un état « préparation… » pendant la
  génération (les blobs PDF prennent un instant).
- `components/library/DomainSection.tsx` : un petit bouton **« ZIP »**
  (`btn-secondary`, discret) dans l'en-tête de chaque domaine, actif seulement si le
  domaine a ≥ 1 document généré, appelant `downloadDomainZip(...)`.
- Aucune des actions ne met d'information dans l'URL.

---

## 7. Tests

- **`exportBundle.test.ts` (TDD)** sur `bundleManifest` : inclusion généré/non,
  filtre obligatoires, nommage `path` (zero-pad + slug), tri par `order`, manifeste
  vide quand rien n'est généré.
- ZIP/PDF (assemblage Blob, jszip, react-pdf) **vérifiés en preview** (taille +
  type des blobs, contenu).

---

## 8. Critères d'acceptation

1. Depuis `/bibliotheque`, l'utilisateur télécharge un **ZIP par domaine** (PDF des
   documents générés du domaine).
2. Il télécharge le **dossier complet** : un ZIP contenant les PDF rangés par
   domaine **+ un PDF consolidé** (garde + sommaire + tous les documents).
3. Le **filtre « obligatoires seulement »** s'applique au dossier complet.
4. Seuls les **documents générés** sont inclus ; aucune action si rien n'est généré.
5. Disclaimers + réf. NIS2 présents ; **aucun** verdict « conforme ».
6. Une seule dépendance ajoutée (`jszip`) ; design sobre inchangé ; pas de PII URL.
