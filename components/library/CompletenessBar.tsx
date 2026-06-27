import type { Completeness } from "@/lib/model";

export function CompletenessBar({ c }: { c: Completeness }) {
  const pct = c.total ? Math.round((c.validated / c.total) * 100) : 0;
  return (
    <div className="card p-6">
      <div className="flex flex-wrap gap-6 items-center justify-between">
        <div className="flex gap-6">
          <Stat n={c.generated} total={c.total} label="générés" />
          <Stat n={c.validated} total={c.total} label="validés" />
          <Stat n={c.missingMandatory} label="obligatoires manquants" tone={c.missingMandatory > 0 ? "warn" : "ok"} />
        </div>
        <div className="text-right">
          <p className="font-display text-2xl text-ink-900">{pct} %</p>
          <p className="text-sm text-ink-600">validés / total</p>
        </div>
      </div>
      <div className="mt-4 h-2 rounded-full bg-cloud-200 overflow-hidden">
        <div className="h-full bg-positive-600" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

function Stat({ n, total, label, tone }: { n: number; total?: number; label: string; tone?: "warn" | "ok" }) {
  const color = tone === "warn" ? "text-warn-600" : "text-ink-900";
  return (
    <div>
      <p className={`font-display text-xl ${color}`}>{n}{total !== undefined ? <span className="text-ink-600 text-base"> / {total}</span> : null}</p>
      <p className="text-sm text-ink-600">{label}</p>
    </div>
  );
}
