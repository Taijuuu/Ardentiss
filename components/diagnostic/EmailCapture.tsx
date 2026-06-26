"use client";
import { useState } from "react";

export function EmailCapture() {
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!email || !consent) return;
    setError(false);
    try {
      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, consent }),
      });
      if (!res.ok) throw new Error("request failed");
      setDone(true);
    } catch {
      setError(true);
    }
  }

  if (done) return <p className="text-sm text-positive-700">Merci — nous avons bien noté votre email.</p>;

  return (
    <form onSubmit={submit} className="card p-5 space-y-3">
      <p className="font-medium text-ink-900">Recevoir un suivi (optionnel)</p>
      <input
        type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
        placeholder="vous@organisation.fr"
        className="w-full px-4 py-2.5 rounded-lg border border-cloud-300 focus:outline-none focus:border-brand-600"
      />
      <label className="flex items-start gap-2 text-sm text-ink-600">
        <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-1" />
        <span>J&apos;accepte d&apos;être recontacté au sujet de ma préparation NIS2. Aucune réponse du test n&apos;est transmise.</span>
      </label>
      <button type="submit" className="btn-secondary" disabled={!email || !consent}>Envoyer</button>
      {error && <p className="text-sm text-warn-600">L&apos;envoi a échoué. Réessayez plus tard.</p>}
    </form>
  );
}
