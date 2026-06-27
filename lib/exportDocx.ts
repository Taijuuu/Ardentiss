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
