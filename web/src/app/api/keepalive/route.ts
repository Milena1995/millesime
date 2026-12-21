import { NextResponse, type NextRequest } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

/** Réveil quotidien (Vercel Cron, voir vercel.json).
 * Le plan gratuit de Supabase met le projet en pause après une semaine sans
 * activité : la connexion échoue alors. Une petite requête par jour l'évite.
 * Si CRON_SECRET est défini sur Vercel, seul le cron de Vercel peut l'appeler. */
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (secret && request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }

  const { error } = await createAdminClient().from("bottles").select("id").limit(1);
  if (error) {
    return NextResponse.json({ ok: false }, { status: 503 });
  }
  return NextResponse.json({ ok: true });
}
