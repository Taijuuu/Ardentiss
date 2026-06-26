"use client";
import { objectives, questions } from "@/content/recyf";
import { Disclaimer } from "./Disclaimer";
import type { Answers } from "@/lib/types";

export function AssessmentStep({
  answers, onAnswer, onBack, onFinish,
}: {
  answers: Answers;
  onAnswer: (id: string, value: string) => void;
  onBack: () => void;
  onFinish: () => void;
}) {
  const answeredCount = questions.filter((q) => answers[q.id]).length;
  const allAnswered = answeredCount === questions.length;

  return (
    <div className="space-y-10">
      <header>
        <h2 className="font-display text-2xl text-ink-900">Auto-évaluation par objectif</h2>
        <p className="mt-2 text-ink-600">{answeredCount} / {questions.length} questions répondues</p>
      </header>

      {objectives.map((o) => (
        <section key={o.id} className="space-y-5">
          <div>
            <p className="eyebrow">{o.code}</p>
            <h3 className="font-display text-xl text-ink-900">{o.title}</h3>
            <p className="text-sm text-ink-600 mt-1">{o.description}</p>
          </div>

          {questions.filter((q) => q.objectiveId === o.id).map((q) => (
            <fieldset key={q.id} className="card p-5 space-y-3">
              <legend className="font-medium text-ink-900">{q.label}</legend>
              <div className="grid gap-2 sm:grid-cols-2">
                {q.options.map((opt) => {
                  const selected = answers[q.id] === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => onAnswer(q.id, opt.value)}
                      aria-pressed={selected}
                      className={`text-left px-4 py-2.5 rounded-lg border text-sm transition ${selected ? "border-brand-600 bg-brand-50 text-ink-900" : "border-cloud-200 hover:border-cloud-300"}`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
              {q.evidenceExpected && (
                <p className="text-xs text-ink-600">Preuve attendue : <span className="text-ink-700">{q.evidenceExpected}</span> <span className="text-ink-600">(dépôt disponible dans une prochaine version)</span></p>
              )}
            </fieldset>
          ))}
        </section>
      ))}

      <Disclaimer>Ce test mesure votre <strong>complétude</strong> (questions répondues), pas votre conformité réelle. Aucune réponse ne fait l&apos;objet d&apos;un verdict légal.</Disclaimer>

      <div className="flex justify-between">
        <button type="button" className="btn-secondary" onClick={onBack}>Retour</button>
        <button type="button" className="btn-primary" disabled={!allAnswered} onClick={onFinish}>Voir mon résultat</button>
      </div>
    </div>
  );
}
