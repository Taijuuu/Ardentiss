"use client";
import type { IntakeField as Field } from "@/lib/model";

export function IntakeFieldInput({
  field, value, onChange,
}: {
  field: Field;
  value: string | string[] | undefined;
  onChange: (id: string, value: string | string[]) => void;
}) {
  if (field.kind === "select") {
    return (
      <label className="block space-y-1.5">
        <span className="font-medium text-ink-900">{field.label}</span>
        <select
          value={(value as string) ?? ""}
          onChange={(e) => onChange(field.id, e.target.value)}
          className="w-full px-4 py-2.5 rounded-lg border border-cloud-300 bg-white focus:outline-none focus:border-brand-600"
        >
          <option value="">— Sélectionner —</option>
          {field.options!.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </label>
    );
  }
  if (field.kind === "checkbox-group") {
    const arr = Array.isArray(value) ? value : [];
    const toggle = (v: string) =>
      onChange(field.id, arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);
    return (
      <fieldset className="space-y-2">
        <legend className="font-medium text-ink-900">{field.label}</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {field.options!.map((o) => (
            <label key={o.value} className="flex items-center gap-2 text-sm text-ink-700">
              <input type="checkbox" checked={arr.includes(o.value)} onChange={() => toggle(o.value)} />
              {o.label}
            </label>
          ))}
        </div>
      </fieldset>
    );
  }
  if (field.kind === "textarea") {
    return (
      <label className="block space-y-1.5">
        <span className="font-medium text-ink-900">{field.label}</span>
        <textarea
          value={(value as string) ?? ""} rows={3} placeholder={field.placeholder}
          onChange={(e) => onChange(field.id, e.target.value)}
          className="w-full px-4 py-2.5 rounded-lg border border-cloud-300 focus:outline-none focus:border-brand-600"
        />
      </label>
    );
  }
  return (
    <label className="block space-y-1.5">
      <span className="font-medium text-ink-900">{field.label}</span>
      <input
        type="text" value={(value as string) ?? ""} placeholder={field.placeholder}
        onChange={(e) => onChange(field.id, e.target.value)}
        className="w-full px-4 py-2.5 rounded-lg border border-cloud-300 focus:outline-none focus:border-brand-600"
      />
    </label>
  );
}
