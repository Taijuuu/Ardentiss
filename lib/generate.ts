import type { DocumentType, Intake, Section } from "@/lib/model";
import { buildTemplate } from "@/content/templates";

function buildValues(dt: DocumentType, intake: Intake, today: Date): Record<string, string> {
  const meta: Record<string, string> = {
    titre: dt.title,
    article: dt.articleRef,
    date: today.toLocaleDateString("fr-FR"),
  };
  const fromIntake: Record<string, string> = {};
  for (const [k, v] of Object.entries(intake)) {
    const joined = Array.isArray(v) ? v.join(", ") : v;
    if (joined && joined.trim() !== "") fromIntake[k] = joined;
  }
  return { ...meta, ...fromIntake };
}

function fill(body: string, values: Record<string, string>): string {
  return body.replace(/\{\{(\w+)\}\}/g, (_, key) => {
    const v = values[key];
    return v !== undefined && v !== "" ? v : `[À COMPLÉTER : ${key}]`;
  });
}

export function generateDocument(dt: DocumentType, intake: Intake, today: Date = new Date()): Section[] {
  const values = buildValues(dt, intake, today);
  return buildTemplate(dt).map((s) => ({ heading: s.heading, body: fill(s.body, values) }));
}
