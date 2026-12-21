import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { consumeCredit, refundCredit } from "@/lib/aiCredit";
import { generateBookImage } from "@/lib/geminiBooks";

/** Régénère seulement la photo du livre (1 crédit IA), sans toucher à la fiche. */
export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  }

  const { front, back } = await request.json().catch(() => ({}));
  if (!front) {
    return NextResponse.json({ error: "Photo de couverture requise" }, { status: 400 });
  }

  const creditError = await consumeCredit(supabase, user.id);
  if (creditError) return creditError;

  try {
    const generatedImageBase64 = await generateBookImage(front, back);
    return NextResponse.json({ generatedImageBase64 });
  } catch (error) {
    console.error("Erreur régénération image (livre):", error);
    await refundCredit(supabase, user.id);
    return NextResponse.json({ error: "La régénération de l'image a échoué" }, { status: 502 });
  }
}
