"use client";
import { eligibilityQuestions } from "@/content/recyf";
import { evaluateEligibility } from "@/lib/eligibility";
import { Disclaimer } from "./Disclaimer";
import type { EligibilityAnswers } from "@/lib/types";

export function EligibilityStep({
  answers, onAnswer, onNext,
}: {
  answers: EligibilityAnswers;
  onAnswer: (id: string, value: string) => void;
  onNext: () => void;
}) {
  const allAnswered = eligibilityQuestions.every((q) => answers[q.id]);
  const result = allAnswered ? evaluateEligibility(answers) : null;

  return (
    <div className="space-y-8">
      <header>
        <h2 className="font-display text-2xl text-ink-900">Êtes-vous concerné par NIS2 ?</h2>
        <p className="mt-2 text-ink-600">Quelques questions pour situer votre organisation. Statut indicatif uniquement.</p>
      </header>

      {eligibilityQuestions.map((q) => (
        <fieldset key={q.id} className="space-y-3">
          <legend className="font-medium text-ink-900">{q.label}</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {q.options.map((o) => {
              const selected = answers[q.id] === o.value;
              return (
                <button
                  key={o.value}
                  type="button"
                  onClick={() => onAnswer(q.id, o.value)}
                  className={`text-left px-4 py-3 rounded-lg border transition ${selected ? "border-brand-600 bg-brand-50 text-ink-900" : "border-cloud-200 hover:border-cloud-300"}`}
                  aria-pressed={selected}
                >
                  {o.label}
                </button>
              );
            })}
          </div>
        </fieldset>
      ))}

      {result && (
        <div className="space-y-3">
          <div className={`rounded-lg border px-4 py-3 ${result.status === "likely_subject" ? "border-brand-200 bg-brand-50" : "border-warn-100 bg-warn-50"}`}>
            <p className="font-semibold text-ink-900">
              {result.status === "likely_subject" ? "Probablement concerné par NIS2" : "À vérifier"}
            </p>
            <p className="text-sm text-ink-600 mt-1">{result.rationale}</p>
          </div>
          <Disclaimer>Ce statut est <strong>indicatif</strong> et ne constitue pas un verdict légal. Seuls un auditeur ou l'ANSSI peuvent statuer sur votre assujettissement.</Disclaimer>
        </div>
      )}

      <div className="flex justify-end">
        <button type="button" className="btn-primary" disabled={!allAnswered} onClick={onNext}>
          Continuer vers l'auto-évaluation
        </button>
      </div>
    </div>
  );
}
