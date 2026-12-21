import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { consumeCredit, refundCredit } from "@/lib/aiCredit";
import { extractBookInfo, generateBookImage } from "@/lib/geminiBooks";

/** Analyse de la couverture + photo générée (1 crédit IA). */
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
    const [extracted, generatedImageBase64] = await Promise.all([
      extractBookInfo(front, back),
      generateBookImage(front, back),
    ]);
    return NextResponse.json({ extracted, generatedImageBase64 });
  } catch (error) {
    console.error("Erreur traitement IA (livre):", error);
    await refundCredit(supabase, user.id);
    return NextResponse.json({ error: "Le traitement IA a échoué" }, { status: 502 });
  }
}
