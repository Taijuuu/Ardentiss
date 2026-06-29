import type { Domain, DocumentType, GeneratedDocument } from "@/lib/model";
import { slug } from "@/lib/slug";
import { siteConfig } from "@/lib/siteConfig";
import { buildDocumentPdfBlob, triggerDownload } from "@/lib/exportPdf";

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
