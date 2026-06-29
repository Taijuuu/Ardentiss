# Phase 3 — Téléchargement groupé — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ajouter à `ardentis-app` le téléchargement groupé : ZIP par domaine (PDF des documents générés) et dossier complet (ZIP rangé par domaine + un PDF consolidé), 100 % client-side.

**Architecture:** Un cœur pur testable (`bundleManifest`) décide quels documents inclure et leurs chemins. Une couche glue navigateur assemble les ZIP avec `jszip` et réutilise la génération PDF existante (`buildDocumentPdfBlob`, extrait par DRY). Un composant react-pdf `DossierPDF` produit le PDF consolidé. Aucune route API.

**Tech Stack:** Next.js 14.2, React 18.3, TypeScript 5.5, Tailwind, Vitest, @react-pdf/renderer (existant), **jszip** (nouveau).

## Global Constraints

- **Versions** existantes inchangées (Next 14.2.x, React 18.3.x, Tailwind 3.4.x, TS 5.5.x).
- **Nouvelle dépendance autorisée : `jszip@^3` uniquement** (types inclus dans le paquet, pas de @types). Aucune autre.
- N'inclure que les **documents générés** (`status !== "a_generer"`).
- **Aucun verdict « conforme »** dans les sorties ; disclaimers + référence article NIS2 présents ; le PDF consolidé porte un disclaimer global.
- **Marque via `siteConfig`** ; noms de fichiers dérivés de `siteConfig.name` + `slug`. **Pas de PII dans l'URL** (export = action client).
- **Design sobre** inchangé : classes `.btn-primary/.btn-secondary`, palette ink/cloud/brand. Zéro violet/glow.
- **react-pdf et jszip importés uniquement via `import()` dynamique** dans les fonctions d'export ; `DossierPDF` porte `"use client"` et n'est chargé que dynamiquement.

---

## Task 1: `bundleManifest` — cœur pur (TDD)

**Files:**
- Create: `lib/exportBundle.ts`
- Test: `lib/__tests__/exportBundle.test.ts`

**Interfaces:**
- Consumes: `Domain`, `DocumentType`, `GeneratedDocument` de `@/lib/model` ; `slug` de `@/lib/slug`.
- Produces: `BundleEntry { path: string; documentTypeId: string }` ; `isGenerated(doc): boolean` ; `bundleManifest(domains, documentTypes, documents, onlyMandatory): BundleEntry[]`.

- [ ] **Step 1: test `lib/__tests__/exportBundle.test.ts`**

```ts
import { describe, it, expect } from "vitest";
import { bundleManifest } from "@/lib/exportBundle";
import type { Domain, DocumentType, GeneratedDocument } from "@/lib/model";

const domains: Domain[] = [
  { id: "d02", order: 2, title: "Analyse & gestion des risques", articleRef: "x" },
  { id: "d01", order: 1, title: "Gouvernance & pilotage", articleRef: "x" },
];
const types: DocumentType[] = [
  { id: "gov-pssi", domainId: "d01", title: "Politique de Sécurité des SI (PSSI)", type: "politique", articleRef: "x", mandatory: true },
  { id: "gov-reco", domainId: "d01", title: "Doc recommandé", type: "politique", articleRef: "x", mandatory: false },
  { id: "risk-x", domainId: "d02", title: "Cartographie des risques", type: "registre", articleRef: "x", mandatory: true },
];
const gen = (id: string, status: GeneratedDocument["status"]): GeneratedDocument =>
  ({ documentTypeId: id, sections: [], status, version: 1, history: [], updatedAt: "" });

describe("bundleManifest", () => {
  it("n'inclut que les générés, triés par order de domaine, chemins NN-domaine/doc.pdf", () => {
    const docs = { "gov-pssi": gen("gov-pssi", "brouillon"), "risk-x": gen("risk-x", "valide") };
    const m = bundleManifest(domains, types, docs, false);
    expect(m.map((e) => e.documentTypeId)).toEqual(["gov-pssi", "risk-x"]);
    expect(m[0].path).toBe("01-gouvernance-pilotage/politique-de-securite-des-si-pssi.pdf");
    expect(m[1].path).toBe("02-analyse-gestion-des-risques/cartographie-des-risques.pdf");
  });
  it("exclut les documents non générés", () => {
    const docs = { "gov-pssi": gen("gov-pssi", "brouillon") };
    expect(bundleManifest(domains, types, docs, false).map((e) => e.documentTypeId)).toEqual(["gov-pssi"]);
  });
  it("filtre les recommandés quand onlyMandatory", () => {
    const docs = { "gov-pssi": gen("gov-pssi", "brouillon"), "gov-reco": gen("gov-reco", "brouillon") };
    expect(bundleManifest(domains, types, docs, true).map((e) => e.documentTypeId)).toEqual(["gov-pssi"]);
  });
  it("renvoie un manifeste vide si rien n'est généré", () => {
    expect(bundleManifest(domains, types, {}, false)).toEqual([]);
  });
});
```

- [ ] **Step 2: run test (échec attendu)** — `npm test -- exportBundle` → FAIL (module introuvable).

- [ ] **Step 3: `lib/exportBundle.ts` (manifeste seul pour cette tâche)**

```ts
import type { Domain, DocumentType, GeneratedDocument } from "@/lib/model";
import { slug } from "@/lib/slug";

export interface BundleEntry { path: string; documentTypeId: string; }

export function isGenerated(doc: GeneratedDocument | undefined): boolean {
  return !!doc && doc.status !== "a_generer";
}

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

export function bundleManifest(
  domains: Domain[],
  documentTypes: DocumentType[],
  documents: Record<string, GeneratedDocument>,
  onlyMandatory: boolean,
): BundleEntry[] {
  const entries: BundleEntry[] = [];
  for (const d of [...domains].sort((a, b) => a.order - b.order)) {
    const folder = `${pad2(d.order)}-${slug(d.title)}`;
    for (const t of documentTypes.filter((t) => t.domainId === d.id)) {
      if (onlyMandatory && !t.mandatory) continue;
      if (!isGenerated(documents[t.id])) continue;
      entries.push({ path: `${folder}/${slug(t.title)}.pdf`, documentTypeId: t.id });
    }
  }
  return entries;
}
```

- [ ] **Step 4: run test (succès attendu)** — `npm test -- exportBundle` → 4 tests PASS.

- [ ] **Step 5: Commit**

```bash
git add lib/exportBundle.ts lib/__tests__/exportBundle.test.ts
git commit -m "feat: bundleManifest — sélection/chemins des documents pour l'export groupé (TDD)"
```

---

## Task 2: jszip + extraction `buildDocumentPdfBlob` + ZIP par domaine

**Files:**
- Modify: `package.json` (ajouter `jszip`)
- Modify: `lib/exportPdf.ts` (extraire `buildDocumentPdfBlob`)
- Modify: `lib/exportBundle.ts` (ajouter `downloadDomainZip`)

**Interfaces:**
- Consumes: `bundleManifest`/`isGenerated` (Task 1) ; `slug`, `siteConfig`, `triggerDownload`.
- Produces: `buildDocumentPdfBlob(dt, doc, org): Promise<Blob>` (export de `exportPdf.ts`) ; `downloadDomainZip(domain, domainTypes, documents, org): Promise<void>`.

- [ ] **Step 1: installer jszip** — `npm install jszip@^3` ; vérifier que `package.json` liste `jszip` (3.x) en dependencies.

- [ ] **Step 2: refactor `lib/exportPdf.ts` — extraire `buildDocumentPdfBlob`**

Remplacer le corps de `downloadPdf` pour passer par une fonction réutilisable. Le fichier devient :
```ts
import type { DocumentType, GeneratedDocument } from "@/lib/model";
import { siteConfig } from "@/lib/siteConfig";
import { slug } from "@/lib/slug";

export async function buildDocumentPdfBlob(dt: DocumentType, doc: GeneratedDocument, org: string): Promise<Blob> {
  const [{ pdf }, { DocumentPDF }] = await Promise.all([
    import("@react-pdf/renderer"),
    import("@/components/pdf/DocumentPDF"),
  ]);
  return pdf(
    DocumentPDF({ dt, org, sections: doc.sections, validated: doc.status === "valide" })
  ).toBlob();
}

export async function downloadPdf(dt: DocumentType, doc: GeneratedDocument, org: string) {
  const blob = await buildDocumentPdfBlob(dt, doc, org);
  triggerDownload(blob, `${siteConfig.name.toLowerCase()}-${slug(dt.title)}.pdf`);
}

export function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
```
> `lib/exportDocx.ts` importe `triggerDownload` depuis ce fichier — signature inchangée, rien à modifier là-bas.

- [ ] **Step 3: ajouter `downloadDomainZip` à `lib/exportBundle.ts`**

Ajouter en bas du fichier :
```ts
import { siteConfig } from "@/lib/siteConfig";
import { buildDocumentPdfBlob, triggerDownload } from "@/lib/exportPdf";

export async function downloadDomainZip(
  domain: Domain, domainTypes: DocumentType[],
  documents: Record<string, GeneratedDocument>, org: string,
): Promise<void> {
  const docs = domainTypes.filter((t) => isGenerated(documents[t.id]));
  if (docs.length === 0) return;
  const JSZip = (await import("jszip")).default;
  const zip = new JSZip();
  for (const t of docs) {
    const blob = await buildDocumentPdfBlob(t, documents[t.id], org);
    zip.file(`${slug(t.title)}.pdf`, blob);
  }
  const out = await zip.generateAsync({ type: "blob" });
  triggerDownload(out, `${siteConfig.name.toLowerCase()}-${slug(domain.title)}.zip`);
}
```

- [ ] **Step 4: vérifier**

Run: `npm run build` → succès (jszip et react-pdf restent en import dynamique).
Run: `npm test` → suite inchangée verte (les 4 tests de Task 1 + l'existant). Aucun test nouveau ici (glue navigateur, vérifiée en preview).

- [ ] **Step 5: Commit**

```bash
git add package.json package-lock.json lib/exportPdf.ts lib/exportBundle.ts
git commit -m "feat: jszip + buildDocumentPdfBlob (DRY) + downloadDomainZip (ZIP par domaine)"
```

---

## Task 3: PDF consolidé `DossierPDF` + dossier complet `downloadFullDossier`

**Files:**
- Create: `components/pdf/DossierPDF.tsx`
- Modify: `lib/exportBundle.ts` (ajouter `downloadFullDossier`)

**Interfaces:**
- Consumes: `bundleManifest`, `buildDocumentPdfBlob`, `triggerDownload`, `siteConfig`, `slug`.
- Produces: `DossierPDF({ org, date, items, generated, validated, total })` ; `downloadFullDossier(domains, documentTypes, documents, org, onlyMandatory): Promise<void>`.
  - `items: { dt: DocumentType; doc: GeneratedDocument; domainTitle: string }[]`.

- [ ] **Step 1: `components/pdf/DossierPDF.tsx`**

```tsx
"use client";
import { Document, Page, Text, View, StyleSheet } from "@react-pdf/renderer";
import { siteConfig } from "@/lib/siteConfig";
import type { DocumentType, GeneratedDocument } from "@/lib/model";

export interface DossierItem { dt: DocumentType; doc: GeneratedDocument; domainTitle: string; }

const s = StyleSheet.create({
  page: { padding: 44, fontSize: 10, color: "#0E1626", fontFamily: "Helvetica" },
  brand: { fontSize: 9, color: "#475569", textTransform: "uppercase", letterSpacing: 1 },
  title: { fontSize: 24, marginTop: 8, fontFamily: "Times-Roman" },
  org: { fontSize: 14, marginTop: 4, fontFamily: "Times-Roman" },
  meta: { color: "#475569", marginTop: 2 },
  disc: { marginTop: 18, padding: 10, backgroundColor: "#F7F8FA", borderWidth: 1, borderColor: "#E4E7EE", borderRadius: 4, color: "#475569" },
  summary: { marginTop: 12, color: "#1E3A5F" },
  h2: { fontSize: 13, marginTop: 20, marginBottom: 6, fontFamily: "Times-Roman" },
  tocRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 3 },
  tocMeta: { color: "#475569" },
  docTitle: { fontSize: 15, marginTop: 4, fontFamily: "Times-Roman" },
  h3: { fontSize: 11, marginTop: 10, marginBottom: 2, fontFamily: "Times-Roman" },
  body: { lineHeight: 1.5 },
  draftNote: { marginTop: 12, color: "#9A3412" },
});

export function DossierPDF({ org, date, items, generated, validated, total }: {
  org: string; date: string; items: DossierItem[]; generated: number; validated: number; total: number;
}) {
  return (
    <Document>
      <Page size="A4" style={s.page}>
        <Text style={s.brand}>{siteConfig.name}</Text>
        <Text style={s.title}>Dossier de conformité NIS2</Text>
        <Text style={s.org}>{org || "Organisation"}</Text>
        <Text style={s.meta}>Généré le {date}</Text>
        <Text style={s.disc}>Ce dossier rassemble des brouillons générés par {siteConfig.name}, à relire et valider par un humain. Il ne certifie pas la conformité NIS2 et ne remplace ni un audit ni l'appréciation de l'ANSSI. Contenu basé sur des modèles d'exemple à remplacer.</Text>
        <Text style={s.summary}>Complétude : {generated} / {total} documents générés · {validated} validés</Text>
        <Text style={s.h2}>Sommaire</Text>
        {items.map((it, i) => (
          <View key={i} style={s.tocRow}>
            <Text>{it.dt.title}</Text>
            <Text style={s.tocMeta}>{it.domainTitle} · {it.dt.articleRef}</Text>
          </View>
        ))}
      </Page>
      {items.map((it, i) => (
        <Page key={i} size="A4" style={s.page}>
          <Text style={s.brand}>{it.domainTitle}</Text>
          <Text style={s.docTitle}>{it.dt.title}</Text>
          <Text style={s.meta}>Référence NIS2 : {it.dt.articleRef} · {it.dt.mandatory ? "obligatoire" : "recommandé"}</Text>
          {it.doc.sections.map((sec, j) => (
            <View key={j} wrap={false}>
              <Text style={s.h3}>{sec.heading}</Text>
              <Text style={s.body}>{sec.body}</Text>
            </View>
          ))}
          {it.doc.status !== "valide" && <Text style={s.draftNote}>Brouillon — à relire et valider.</Text>}
        </Page>
      ))}
    </Document>
  );
}
```

- [ ] **Step 2: ajouter `downloadFullDossier` à `lib/exportBundle.ts`**

```ts
export async function downloadFullDossier(
  domains: Domain[], documentTypes: DocumentType[],
  documents: Record<string, GeneratedDocument>, org: string, onlyMandatory: boolean,
): Promise<void> {
  const manifest = bundleManifest(domains, documentTypes, documents, onlyMandatory);
  if (manifest.length === 0) return;

  const JSZip = (await import("jszip")).default;
  const { pdf } = await import("@react-pdf/renderer");
  const { DossierPDF } = await import("@/components/pdf/DossierPDF");

  const zip = new JSZip();
  const byId = new Map(documentTypes.map((t) => [t.id, t]));
  const titleByDomain = new Map(domains.map((d) => [d.id, d.title]));
  const items: { dt: DocumentType; doc: GeneratedDocument; domainTitle: string }[] = [];

  for (const entry of manifest) {
    const dt = byId.get(entry.documentTypeId)!;
    const doc = documents[entry.documentTypeId];
    zip.file(entry.path, await buildDocumentPdfBlob(dt, doc, org));
    items.push({ dt, doc, domainTitle: titleByDomain.get(dt.domainId) ?? "" });
  }

  const total = onlyMandatory ? documentTypes.filter((t) => t.mandatory).length : documentTypes.length;
  const validated = items.filter((it) => it.doc.status === "valide").length;
  const date = new Date().toLocaleDateString("fr-FR");
  const dossierBlob = await pdf(
    DossierPDF({ org, date, items, generated: items.length, validated, total })
  ).toBlob();
  zip.file("dossier-consolide.pdf", dossierBlob);

  const out = await zip.generateAsync({ type: "blob" });
  triggerDownload(out, `${siteConfig.name.toLowerCase()}-dossier-nis2.zip`);
}
```

- [ ] **Step 3: vérifier**

Run: `npm run build` → succès. Run: `npm test` → suite verte inchangée.

- [ ] **Step 4: Commit**

```bash
git add components/pdf/DossierPDF.tsx lib/exportBundle.ts
git commit -m "feat: PDF consolidé (DossierPDF) + downloadFullDossier (ZIP complet + sommaire)"
```

---

## Task 4: Câblage UI (bibliothèque + section domaine)

**Files:**
- Modify: `components/library/Library.tsx` (bouton « Télécharger le dossier »)
- Modify: `components/library/DomainSection.tsx` (bouton « ZIP » par domaine)

**Interfaces:**
- Consumes: `downloadFullDossier`, `downloadDomainZip` de `@/lib/exportBundle` ; le store, `domains`, `documentTypes`, `computeCompleteness` (déjà présents dans Library).
- Produces: actions d'export branchées ; `DomainSection` reçoit une prop `org: string`.

- [ ] **Step 1: `components/library/Library.tsx` — bouton dossier + état busy**

Ajouter l'import :
```tsx
import { downloadFullDossier } from "@/lib/exportBundle";
```
Dans le composant, après le calcul de `completeness`/`visibleTypes`, ajouter l'état et le handler :
```tsx
  const [busy, setBusy] = useState(false);
  const org = (store.intake.raison_sociale as string) || "";
  const handleDossier = async () => {
    setBusy(true);
    try {
      await downloadFullDossier(domains, documentTypes, store.documents, org, onlyMandatory);
    } finally {
      setBusy(false);
    }
  };
```
Dans la zone d'actions de l'en-tête (à côté de « Tout générer » / « Régénérer tout »), regrouper les boutons dans un `<div className="flex flex-wrap gap-2">` et ajouter :
```tsx
        <button type="button" className="btn-primary" disabled={busy || completeness.generated === 0} onClick={handleDossier}>
          {busy ? "Préparation…" : "Télécharger le dossier"}
        </button>
```
Passer `org` à chaque `DomainSection` (voir Step 2) : dans la boucle de rendu, ajouter la prop `org={org}` à `<DomainSection ... />`.

- [ ] **Step 2: `components/library/DomainSection.tsx` — bouton « ZIP » par domaine**

Au début du fichier, ajouter l'import et l'état React :
```tsx
import { useState } from "react";
import { downloadDomainZip } from "@/lib/exportBundle";
```
Étendre la signature pour recevoir `org` :
```tsx
export function DomainSection({
  domain, types, documents, org,
}: {
  domain: Domain;
  types: DocumentType[];
  documents: Record<string, GeneratedDocument>;
  org: string;
}) {
  const [busy, setBusy] = useState(false);
  const generatedCount = types.filter((t) => documents[t.id] && documents[t.id].status !== "a_generer").length;
  const onZip = async () => {
    setBusy(true);
    try { await downloadDomainZip(domain, types, documents, org); }
    finally { setBusy(false); }
  };
```
Dans l'en-tête du domaine (le `<div>` qui contient l'eyebrow + le titre), passer en `flex items-start justify-between` et ajouter à droite le bouton :
```tsx
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="eyebrow">{domain.articleRef}</p>
          <h3 className="font-display text-xl text-ink-900">{domain.order}. {domain.title}</h3>
        </div>
        <button type="button" className="btn-secondary text-xs" disabled={busy || generatedCount === 0} onClick={onZip}>
          {busy ? "…" : "ZIP"}
        </button>
      </div>
```
(Le reste du composant — la liste `<ul>` des documents — est inchangé.)

- [ ] **Step 3: vérifier**

Run: `npm run build` → succès. Run: `npm test` → suite verte inchangée.
Preview : sur `/bibliotheque` après « Tout générer », « Télécharger le dossier » produit un ZIP (`application/zip`) contenant `dossier-consolide.pdf` + un PDF par document rangé en `NN-domaine/` ; le bouton « ZIP » d'un domaine produit un ZIP des PDF de ce domaine ; le filtre « obligatoires seulement » réduit le contenu du dossier complet ; boutons désactivés si rien n'est généré.

- [ ] **Step 4: Commit**

```bash
git add components/library/Library.tsx components/library/DomainSection.tsx
git commit -m "feat: UI export groupé — « Télécharger le dossier » + « ZIP » par domaine"
```

---

## Self-Review (effectuée)

- **Couverture spec :** `bundleManifest` pur/testé (Task 1) · jszip + `buildDocumentPdfBlob` DRY + ZIP par domaine (Task 2) · `DossierPDF` consolidé + dossier complet (Task 3) · UI « Télécharger le dossier » + « ZIP » par domaine, filtre obligatoires respecté, désactivation si rien de généré (Task 4). Garde-fous : générés seulement, disclaimers + réf. NIS2, pas de « conforme », `siteConfig`, import dynamique react-pdf/jszip. ✅
- **Cohérence des types :** `BundleEntry`, `bundleManifest(domains, documentTypes, documents, onlyMandatory)`, `isGenerated`, `buildDocumentPdfBlob(dt, doc, org)`, `triggerDownload`, `downloadDomainZip(domain, domainTypes, documents, org)`, `downloadFullDossier(domains, documentTypes, documents, org, onlyMandatory)`, `DossierItem`, `DossierPDF({org,date,items,generated,validated,total})` — signatures stables de la définition à l'usage. ✅
- **Placeholders :** aucun ; les vérifications ZIP/PDF sont explicitement déléguées à la preview (glue navigateur non unit-testable sans DOM).
