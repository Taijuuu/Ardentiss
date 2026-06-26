export function Disclaimer({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-sm text-ink-600 bg-cloud-50 border border-cloud-200 rounded-lg px-4 py-3">
      <span className="font-semibold text-ink-700">À noter — </span>
      {children}
    </p>
  );
}
