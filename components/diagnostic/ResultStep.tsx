"use client";
import { objectives, questions } from "@/content/recyf";
import { computeScore } from "@/lib/scoring";
import { evaluateEligibility } from "@/lib/eligibility";
import { ScoreGauge } from "./ScoreGauge";
import { EmailCapture } from "./EmailCapture";
import { Disclaimer } from "./Disclaimer";
import type { Answers, EligibilityAnswers } from "@/lib/types";

export function ResultStep({
  answers, eligAnswers, onBack, onReset, onDownloadPdf,
}: {
  answers: Answers;
  eligAnswers: EligibilityAnswers;
  onBack: () => void;
  onReset: () => void;
  onDownloadPdf?: () => void;
}) {
  const score = computeScore(objectives, questions, answers);
  const eligibility = evaluateEligibility(eligAnswers);

  return (
    <div className="space-y-10">
      <header className="space-y-2">
        <h2 className="font-display text-2xl text-ink-900">Votre rapport de préparation</h2>
        <p className="text-ink-600">Statut d&apos;assujettissement : <strong className="text-ink-900">{eligibility.status === "likely_subject" ? "probablement concerné" : "à vérifier"}</strong> (indicatif).</p>
      </header>

      <div className="card p-6"><ScoreGauge value={score.global} /></div>

      <section className="space-y-3">
        <h3 className="font-display text-xl text-ink-900">Détail par objectif</h3>
        {score.perObjective.map((o) => (
          <div key={o.objectiveId} className="space-y-1.5">
            <div className="flex justify-between text-sm">
              <span className="text-ink-900">{o.code} — {o.title}</span>
              <span className="text-ink-600">{Math.round(o.completeness * 100)} %</span>
            </div>
            <div className="h-2 rounded-full bg-cloud-200 overflow-hidden">
              <div className="h-full bg-brand-500" style={{ width: `${Math.round(o.completeness * 100)}%` }} />
            </div>
          </div>
        ))}
      </section>

      <section className="space-y-3">
        <h3 className="font-display text-xl text-ink-900">Plan d&apos;action priorisé</h3>
        {score.actionItems.length === 0 ? (
          <p className="text-ink-600">Aucune action prioritaire détectée sur le périmètre testé.</p>
        ) : (
          <ol className="space-y-3">
            {score.actionItems.map((a) => (
              <li key={a.questionId} className="card p-4">
                <p className="font-medium text-ink-900">{a.missing}</p>
                <p className="text-sm text-ink-600 mt-1">Objectif : {a.objectiveTitle}{a.evidenceExpected ? ` · Preuve attendue : ${a.evidenceExpected}` : ""}</p>
                <p className="text-sm text-brand-600 mt-1">Document à générer : {a.relatedDocuments.map((d) => d.title).join(", ")}</p>
              </li>
            ))}
          </ol>
        )}
      </section>

      <Disclaimer>Ce rapport mesure la <strong>complétude</strong> de votre préparation. Il ne certifie pas la conformité NIS2 et ne remplace ni un audit ni l&apos;appréciation de l&apos;ANSSI. Les documents générés (prochaine étape) sont des brouillons à relire et valider.</Disclaimer>

      <EmailCapture />

      <div className="flex flex-wrap justify-between gap-3">
        <button type="button" className="btn-secondary" onClick={onBack}>Retour</button>
        <div className="flex gap-3">
          <button type="button" className="btn-secondary" onClick={onReset}>Recommencer</button>
          {onDownloadPdf && <button type="button" className="btn-primary" onClick={onDownloadPdf}>Télécharger le rapport (PDF)</button>}
        </div>
      </div>
    </div>
  );
}
