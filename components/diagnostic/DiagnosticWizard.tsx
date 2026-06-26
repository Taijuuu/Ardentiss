"use client";
import { useDiagnosticState } from "@/lib/useDiagnosticState";
import { Stepper } from "./Stepper";
import { EligibilityStep } from "./EligibilityStep";
import { AssessmentStep } from "./AssessmentStep";
import { ResultStep } from "./ResultStep";
import { siteConfig } from "@/lib/siteConfig";
import { computeScore } from "@/lib/scoring";
import { evaluateEligibility } from "@/lib/eligibility";
import { objectives, questions } from "@/content/recyf";
import { downloadReport } from "@/lib/downloadReport";

export function DiagnosticWizard() {
  const s = useDiagnosticState();
  if (!s.hydrated) return null;

  return (
    <main className="container-page py-12 sm:py-16 max-w-3xl">
      <p className="eyebrow">{siteConfig.name} · Test de préparation NIS2</p>
      <div className="mt-4 mb-10"><Stepper current={s.step} /></div>

      {s.step === "eligibility" && (
        <EligibilityStep
          answers={s.eligAnswers}
          onAnswer={s.setEligAnswer}
          onNext={() => s.setStep("assessment")}
        />
      )}

      {s.step === "assessment" && (
        <AssessmentStep
          answers={s.answers}
          onAnswer={s.setAnswer}
          onBack={() => s.setStep("eligibility")}
          onFinish={() => s.setStep("result")}
        />
      )}

      {s.step === "result" && (
        <ResultStep
          answers={s.answers}
          eligAnswers={s.eligAnswers}
          onBack={() => s.setStep("assessment")}
          onReset={() => { s.reset(); }}
          onDownloadPdf={() =>
            downloadReport({
              score: computeScore(objectives, questions, s.answers),
              eligibility: evaluateEligibility(s.eligAnswers),
            })
          }
        />
      )}
    </main>
  );
}
