export function ScoreGauge({ value }: { value: number }) {
  const pct = Math.max(0, Math.min(100, value));
  // Couleur sobre dérivée du niveau — pas de glow.
  const tone = pct >= 75 ? "text-positive-600" : pct >= 40 ? "text-brand-600" : "text-warn-600";
  return (
    <div className="flex items-center gap-5">
      <div className="relative h-28 w-28">
        <svg viewBox="0 0 36 36" className="h-28 w-28 -rotate-90">
          <circle cx="18" cy="18" r="15.5" fill="none" stroke="#E4E7EE" strokeWidth="3" />
          <circle cx="18" cy="18" r="15.5" fill="none" stroke="currentColor" strokeWidth="3"
            className={tone} strokeDasharray={`${(pct / 100) * 97.4} 97.4`} strokeLinecap="round" />
        </svg>
        <div className="absolute inset-0 grid place-items-center">
          <span className="font-display text-2xl text-ink-900">{pct}</span>
        </div>
      </div>
      <div>
        <p className="font-medium text-ink-900">Score de préparation</p>
        <p className="text-sm text-ink-600 max-w-xs">Mesure votre complétude, pas votre conformité.</p>
      </div>
    </div>
  );
}
