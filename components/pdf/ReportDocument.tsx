"use client";
// react-pdf ne fonctionne pas côté serveur : ce module ne doit jamais entrer
// dans le graphe serveur. Importé uniquement dynamiquement par lib/downloadReport.
import { Document, Page, Text, View, StyleSheet } from "@react-pdf/renderer";
import { siteConfig } from "@/lib/siteConfig";
import type { ScoreResult, EligibilityResult } from "@/lib/types";

const s = StyleSheet.create({
  page: { padding: 40, fontSize: 10, color: "#0E1626", fontFamily: "Helvetica" },
  brand: { fontSize: 9, color: "#475569", textTransform: "uppercase", letterSpacing: 1 },
  h1: { fontSize: 20, marginTop: 6, marginBottom: 2, fontFamily: "Times-Roman" },
  meta: { color: "#475569", marginBottom: 16 },
  scoreBox: { borderWidth: 1, borderColor: "#E4E7EE", borderRadius: 6, padding: 14, marginBottom: 18 },
  scoreNum: { fontSize: 28, fontFamily: "Times-Roman" },
  h2: { fontSize: 13, marginTop: 14, marginBottom: 6, fontFamily: "Times-Roman" },
  row: { flexDirection: "row", justifyContent: "space-between", marginBottom: 4 },
  item: { borderWidth: 1, borderColor: "#E4E7EE", borderRadius: 4, padding: 8, marginBottom: 6 },
  doc: { color: "#1E3A5F", marginTop: 2 },
  disc: { marginTop: 18, padding: 10, backgroundColor: "#F7F8FA", borderWidth: 1, borderColor: "#E4E7EE", borderRadius: 4, color: "#475569" },
});

export function ReportDocument({ score, eligibility, date }: { score: ScoreResult; eligibility: EligibilityResult; date: string }) {
  return (
    <Document>
      <Page size="A4" style={s.page}>
        <Text style={s.brand}>{siteConfig.name} · Rapport de préparation NIS2</Text>
        <Text style={s.h1}>Rapport de préparation NIS2 / ReCyF</Text>
        <Text style={s.meta}>Généré le {date} · Statut d'assujettissement (indicatif) : {eligibility.status === "likely_subject" ? "probablement concerné" : "à vérifier"}</Text>

        <View style={s.scoreBox}>
          <Text>Score de préparation (complétude)</Text>
          <Text style={s.scoreNum}>{score.global} / 100</Text>
        </View>

        <Text style={s.h2}>Détail par objectif</Text>
        {score.perObjective.map((o) => (
          <View key={o.objectiveId} style={s.row}>
            <Text>{o.code} — {o.title}</Text>
            <Text>{Math.round(o.completeness * 100)} %</Text>
          </View>
        ))}

        <Text style={s.h2}>Plan d'action priorisé</Text>
        {score.actionItems.length === 0 ? (
          <Text>Aucune action prioritaire sur le périmètre testé.</Text>
        ) : score.actionItems.map((a) => (
          <View key={a.questionId} style={s.item}>
            <Text>{a.missing}</Text>
            <Text style={{ color: "#475569", marginTop: 2 }}>Objectif : {a.objectiveTitle}{a.evidenceExpected ? ` · Preuve attendue : ${a.evidenceExpected}` : ""}</Text>
            <Text style={s.doc}>Document à générer : {a.relatedDocuments.map((d) => d.title).join(", ")}</Text>
          </View>
        ))}

        <Text style={s.disc}>
          Ce rapport mesure la complétude de votre préparation NIS2/ReCyF. Il ne certifie pas la conformité et ne remplace ni un audit ni l'appréciation de l'ANSSI. Contenu de test basé sur un jeu d'exemple. Les documents générés ultérieurement sont des brouillons à relire et valider par un humain.
        </Text>
      </Page>
    </Document>
  );
}
