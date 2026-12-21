import { randomUUID } from "crypto";
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { cleanBookFields } from "@/lib/bookInput";

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  }

  const body = await request.json().catch(() => ({}));
  const fields = cleanBookFields(body);
  const imageBase64: unknown = body.imageBase64;
  if (!fields.titre || typeof imageBase64 !== "string" || !imageBase64) {
    return NextResponse.json({ error: "Titre et photo requis" }, { status: 400 });
  }

  // Même bucket que les bouteilles, dans un sous-dossier "livres".
  const path = `${user.id}/livres/${randomUUID()}.jpg`;
  const { error: uploadError } = await supabase.storage
    .from("bottle-images")
    .upload(path, Buffer.from(imageBase64, "base64"), { contentType: "image/jpeg" });
  if (uploadError) {
    return NextResponse.json({ error: uploadError.message }, { status: 500 });
  }

  const {
    data: { publicUrl },
  } = supabase.storage.from("bottle-images").getPublicUrl(path);

  const { data: book, error } = await supabase
    .from("books")
    .insert({ ...fields, user_id: user.id, image_url: publicUrl })
    .select()
    .single();
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ book });
}
