// Step type previously from useDiagnosticState (removed in v2 refactor) — inlined here.
type Step = "eligibility" | "assessment" | "result";

const STEPS: { id: Step; label: string }[] = [
  { id: "eligibility", label: "Assujettissement" },
  { id: "assessment", label: "Auto-évaluation" },
  { id: "result", label: "Résultat" },
];

export function Stepper({ current }: { current: Step }) {
  const idx = STEPS.findIndex((s) => s.id === current);
  return (
    <ol className="flex items-center gap-3 text-sm">
      {STEPS.map((s, i) => (
        <li key={s.id} className="flex items-center gap-3">
          <span className={`flex items-center gap-2 ${i <= idx ? "text-ink-900 font-semibold" : "text-ink-600"}`}>
            <span className={`grid place-items-center h-6 w-6 rounded-full text-xs border ${i <= idx ? "bg-ink-900 text-white border-ink-900" : "border-cloud-300 text-ink-600"}`}>{i + 1}</span>
            {s.label}
          </span>
          {i < STEPS.length - 1 && <span className="h-px w-6 bg-cloud-300" />}
        </li>
      ))}
    </ol>
  );
}
