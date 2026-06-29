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
