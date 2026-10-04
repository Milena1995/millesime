import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { checkOwnerPin, PIN_PATTERN, setOwnerPin } from "@/lib/pin";

/** Change le code PIN de connexion. Exige l'ancien code. */
export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  }

  const { currentPin, newPin } = (await request.json().catch(() => ({}))) as {
    currentPin?: unknown;
    newPin?: unknown;
  };
  if (typeof currentPin !== "string" || typeof newPin !== "string") {
    return NextResponse.json({ error: "Champs manquants." }, { status: 400 });
  }
  if (!PIN_PATTERN.test(newPin)) {
    return NextResponse.json(
      { error: "Le nouveau code doit contenir de 4 à 12 chiffres." },
      { status: 400 },
    );
  }

  const check = await checkOwnerPin(currentPin);
  if (!check.ok) {
    const error = check.status === 401 ? "Code actuel incorrect." : check.error;
    return NextResponse.json({ error }, { status: check.status });
  }
  if (check.user.id !== user.id) {
    return NextResponse.json({ error: "Action réservée à la propriétaire." }, { status: 403 });
  }

  const { error } = await setOwnerPin(user.id, newPin);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
