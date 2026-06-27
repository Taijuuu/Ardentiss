"use client";
import Link from "next/link";
import type { Domain, DocumentType, GeneratedDocument } from "@/lib/model";
import { statusLabel } from "@/lib/statusLabel";

export function DomainSection({
  domain, types, documents,
}: {
  domain: Domain;
  types: DocumentType[];
  documents: Record<string, GeneratedDocument>;
}) {
  return (
    <section className="space-y-3">
      <div>
        <p className="eyebrow">{domain.articleRef}</p>
        <h3 className="font-display text-xl text-ink-900">{domain.order}. {domain.title}</h3>
      </div>
      <ul className="grid gap-2">
        {types.map((dt) => {
          const st = statusLabel(documents[dt.id]?.status);
          return (
            <li key={dt.id}>
              <Link href={`/documents/${dt.id}`} className="card px-4 py-3 flex items-center justify-between hover:border-cloud-300">
                <span className="flex items-center gap-2">
                  <span className="text-ink-900">{dt.title}</span>
                  {!dt.mandatory && <span className="text-xs text-ink-600 border border-cloud-200 rounded px-1.5 py-0.5">recommandé</span>}
                  {dt.mandatory && <span className="text-xs text-brand-700 border border-brand-200 rounded px-1.5 py-0.5">obligatoire</span>}
                </span>
                <span className={`text-xs border rounded-full px-2.5 py-0.5 ${st.className}`}>{st.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
