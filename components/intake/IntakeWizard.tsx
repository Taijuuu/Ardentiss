"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { intakeFields, intakeSteps } from "@/lib/intakeSchema";
import { useStore } from "@/lib/store";
import { Stepper } from "@/components/diagnostic/Stepper";
import { Disclaimer } from "@/components/diagnostic/Disclaimer";
import { IntakeFieldInput } from "./IntakeField";
import type { Intake } from "@/lib/model";

export function IntakeWizard() {
  const store = useStore();
  const router = useRouter();
  const [stepIdx, setStepIdx] = useState(0);
  const [draft, setDraft] = useState<Intake>({});

  // hydrate the local draft once the store is ready
  const [seeded, setSeeded] = useState(false);
  if (store.hydrated && !seeded) {
    setDraft(store.intake);
    setSeeded(true);
  }
  if (!store.hydrated) return null;

  const step = intakeSteps[stepIdx];
  const fields = intakeFields.filter((f) => f.step === step.id);
  const onChange = (id: string, value: string | string[]) => setDraft((d) => ({ ...d, [id]: value }));
  const isLast = stepIdx === intakeSteps.length - 1;

  const finish = () => { store.setIntake(draft); router.push("/bibliotheque"); };

  return (
    <main className="container-page py-12 sm:py-16 max-w-2xl">
      <p className="eyebrow">Collecte · pré-remplit vos documents</p>
      <div className="mt-4 mb-8">
        <Stepper steps={[...intakeSteps]} currentId={step.id} />
      </div>
      <h2 className="font-display text-2xl text-ink-900 mb-6">{step.label}</h2>

      <div className="space-y-5">
        {fields.map((f) => (
          <IntakeFieldInput key={f.id} field={f} value={draft[f.id]} onChange={onChange} />
        ))}
      </div>

      <div className="mt-8"><Disclaimer>Ces informations servent uniquement à pré-remplir vos documents. Aucune donnée n&apos;est transmise hors de votre navigateur en Phase 1.</Disclaimer></div>

      <div className="mt-6 flex justify-between">
        <button type="button" className="btn-secondary" disabled={stepIdx === 0} onClick={() => setStepIdx((i) => i - 1)}>Retour</button>
        {isLast
          ? <button type="button" className="btn-primary" onClick={finish}>Enregistrer &amp; voir mes documents</button>
          : <button type="button" className="btn-primary" onClick={() => setStepIdx((i) => i + 1)}>Continuer</button>}
      </div>
    </main>
  );
}
