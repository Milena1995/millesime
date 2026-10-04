import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { checkOwnerPin } from "@/lib/pin";

/** Connexion par code PIN (voir lib/pin.ts) : ouvre une session sans passer par un email. */
export async function POST(request: NextRequest) {
  const { pin } = (await request.json().catch(() => ({}))) as { pin?: unknown };
  if (typeof pin !== "string") {
    return NextResponse.json({ error: "Code manquant." }, { status: 400 });
  }

  const check = await checkOwnerPin(pin);
  if (!check.ok) {
    return NextResponse.json({ error: check.error }, { status: check.status });
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.verifyOtp({
    type: "magiclink",
    token_hash: check.hashedToken,
  });
  if (error) {
    return NextResponse.json({ error: "Connexion impossible pour le moment." }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
