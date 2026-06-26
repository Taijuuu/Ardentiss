import { NextResponse } from "next/server";

// Stub Phase 1 : log seulement. À brancher CRM/email en Phase 2.
// Aucune réponse du test, aucune PII en dehors de l'email volontairement saisi.
export async function POST(req: Request) {
  try {
    const { email, consent } = await req.json();
    if (!email || consent !== true) {
      return NextResponse.json({ ok: false, error: "email et consentement requis" }, { status: 400 });
    }
    console.log("[lead]", { email, at: new Date().toISOString() });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
}
