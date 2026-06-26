import type { ScoreResult, EligibilityResult } from "@/lib/types";
import { siteConfig } from "@/lib/siteConfig";

export async function downloadReport(args: { score: ScoreResult; eligibility: EligibilityResult }) {
  const date = new Date().toLocaleDateString("fr-FR");

  // Dynamic imports to keep @react-pdf/renderer out of the server module graph
  const [{ pdf }, { ReportDocument }] = await Promise.all([
    import("@react-pdf/renderer"),
    import("@/components/pdf/ReportDocument"),
  ]);

  const blob = await pdf(
    ReportDocument({ score: args.score, eligibility: args.eligibility, date })
  ).toBlob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${siteConfig.name.toLowerCase()}-rapport-nis2.pdf`;
  a.click();
  URL.revokeObjectURL(url);
}
