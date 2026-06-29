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
        <Text style={s.disc}>Ce dossier rassemble des brouillons générés par {siteConfig.name}, à relire et valider par un humain. Il ne certifie pas la conformité NIS2 et ne remplace ni un audit ni l&apos;appréciation de l&apos;ANSSI. Contenu basé sur des modèles d&apos;exemple à remplacer.</Text>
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
