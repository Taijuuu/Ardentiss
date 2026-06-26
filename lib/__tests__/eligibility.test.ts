import { describe, it, expect } from "vitest";
import { evaluateEligibility } from "@/lib/eligibility";

describe("evaluateEligibility (indicatif, SAMPLE)", () => {
  it("classe 'likely_subject' un secteur listé de taille moyenne/grande", () => {
    expect(evaluateEligibility({ "elig-sector": "energy", "elig-size": "medium" }).status).toBe("likely_subject");
    expect(evaluateEligibility({ "elig-sector": "health", "elig-size": "large" }).status).toBe("likely_subject");
  });
  it("classe 'to_verify' une petite structure ou un secteur non listé", () => {
    expect(evaluateEligibility({ "elig-sector": "energy", "elig-size": "small" }).status).toBe("to_verify");
    expect(evaluateEligibility({ "elig-sector": "other", "elig-size": "large" }).status).toBe("to_verify");
  });
  it("classe 'to_verify' quand des réponses manquent", () => {
    expect(evaluateEligibility({}).status).toBe("to_verify");
  });
});
