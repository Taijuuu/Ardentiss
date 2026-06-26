"use client";
import { useEffect, useState } from "react";
import type { Answers, EligibilityAnswers } from "@/lib/types";

export type Step = "eligibility" | "assessment" | "result";
const KEY = "ardentis-diagnostic-v1";

interface Persisted {
  step: Step;
  eligAnswers: EligibilityAnswers;
  answers: Answers;
}

const EMPTY: Persisted = { step: "eligibility", eligAnswers: {}, answers: {} };

export function useDiagnosticState() {
  const [state, setState] = useState<Persisted>(EMPTY);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setState({ ...EMPTY, ...JSON.parse(raw) });
    } catch {}
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) localStorage.setItem(KEY, JSON.stringify(state));
  }, [state, hydrated]);

  return {
    hydrated,
    step: state.step,
    eligAnswers: state.eligAnswers,
    answers: state.answers,
    setStep: (step: Step) => setState((s) => ({ ...s, step })),
    setEligAnswer: (id: string, value: string) =>
      setState((s) => ({ ...s, eligAnswers: { ...s.eligAnswers, [id]: value } })),
    setAnswer: (id: string, value: string) =>
      setState((s) => ({ ...s, answers: { ...s.answers, [id]: value } })),
    reset: () => setState(EMPTY),
  };
}
