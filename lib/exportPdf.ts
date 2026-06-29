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
