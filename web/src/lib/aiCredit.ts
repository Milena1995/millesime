import { NextResponse } from "next/server";
import type { SupabaseClient } from "@supabase/supabase-js";

/** Débite 1 crédit IA. Renvoie une réponse d'erreur à renvoyer telle quelle, ou null si OK. */
export async function consumeCredit(
  supabase: SupabaseClient,
  userId: string,
): Promise<NextResponse | null> {
  const { data: hasCredit, error } = await supabase.rpc("consume_ai_credit", {
    p_user_id: userId,
  });
  if (error) {
    console.error("Erreur vérification crédits IA:", error);
    return NextResponse.json({ error: "Erreur de vérification des crédits" }, { status: 500 });
  }
  if (!hasCredit) {
    return NextResponse.json(
      { error: "Tu as épuisé tes crédits IA.", code: "NO_CREDITS" },
      { status: 402 },
    );
  }
  return null;
}

/** Rembourse le crédit quand le traitement IA échoue. Échec silencieux. */
export async function refundCredit(supabase: SupabaseClient, userId: string) {
  try {
    await supabase.rpc("refund_ai_credit", { p_user_id: userId });
  } catch {
    // On préfère renvoyer l'erreur d'origine.
  }
}
