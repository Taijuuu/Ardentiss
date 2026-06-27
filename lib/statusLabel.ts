import type { DocStatus } from "@/lib/model";

export function statusLabel(status: DocStatus | undefined): { label: string; className: string } {
  switch (status) {
    case "brouillon": return { label: "Brouillon", className: "bg-warn-50 text-warn-700 border-warn-100" };
    case "en_revue": return { label: "En revue", className: "bg-brand-50 text-brand-700 border-brand-200" };
    case "valide": return { label: "Validé", className: "bg-positive-50 text-positive-700 border-positive-100" };
    default: return { label: "À générer", className: "bg-cloud-50 text-ink-600 border-cloud-200" };
  }
}
