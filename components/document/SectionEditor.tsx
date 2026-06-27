"use client";
import type { Section } from "@/lib/model";

export function SectionEditor({
  sections, onChange,
}: {
  sections: Section[];
  onChange: (index: number, body: string) => void;
}) {
  return (
    <div className="space-y-5">
      {sections.map((s, i) => (
        <div key={i} className="space-y-1.5">
          <p className="font-medium text-ink-900">{s.heading}</p>
          <textarea
            value={s.body} rows={4}
            onChange={(e) => onChange(i, e.target.value)}
            className="w-full px-4 py-2.5 rounded-lg border border-cloud-300 focus:outline-none focus:border-brand-600 font-sans text-sm"
          />
        </div>
      ))}
    </div>
  );
}
