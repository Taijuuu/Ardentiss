"use client";
import { Document, Page, Text, View, StyleSheet } from "@react-pdf/renderer";
import { siteConfig } from "@/lib/siteConfig";
import type { DocumentType, Section } from "@/lib/model";

const s = StyleSheet.create({
  page: { padding: 44, fontSize: 10, color: "#0E1626", fontFamily: "Helvetica" },
  brand: { fontSize: 9, color: "#475569", textTransform: "uppercase", letterSpacing: 1 },
  h1: { fontSize: 18, marginTop: 6, fontFamily: "Times-Roman" },
  meta: { color: "#475569", marginBottom: 14, marginTop: 2 },
  h2: { fontSize: 12, marginTop: 12, marginBottom: 3, fontFamily: "Times-Roman" },
  body: { lineHeight: 1.5 },
  disc: { marginTop: 18, padding: 10, backgroundColor: "#F7F8FA", borderWidth: 1, borderColor: "#E4E7EE", borderRadius: 4, color: "#475569" },
});

export function DocumentPDF({ dt, org, sections, validated }: { dt: DocumentType; org: string; sections: Section[]; validated: boolean }) {
  return (
    <Document>
      <Page size="A4" style={s.page}>
        <Text style={s.brand}>{siteConfig.name} · {org || "Organisation"}</Text>
        <Text style={s.h1}>{dt.title}</Text>
        <Text style={s.meta}>Référence NIS2 : {dt.articleRef} · {dt.mandatory ? "obligatoire" : "recommandé"}</Text>
        {sections.map((sec, i) => (
          <View key={i} wrap={false}>
            <Text style={s.h2}>{sec.heading}</Text>
            <Text style={s.body}>{sec.body}</Text>
          </View>
        ))}
        {!validated && (
          <Text style={s.disc}>Brouillon généré par {siteConfig.name} — à relire et valider par un humain. Ce document ne certifie pas la conformité NIS2. Contenu basé sur un modèle d'exemple à remplacer.</Text>
        )}
      </Page>
    </Document>
  );
}
