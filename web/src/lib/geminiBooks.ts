import type { Part } from "@google/genai";
import { geminiClient } from "@/lib/gemini";
import type { ExtractedBookInfo } from "@/lib/types";

const BOOK_KEYS = ["titre", "auteur", "genre", "annee", "editeur", "pages", "resume"] as const;

function text(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

function normalize(parsed: Partial<Record<string, unknown>>): ExtractedBookInfo {
  const pages = Number(parsed.pages);
  return {
    titre: text(parsed.titre),
    auteur: text(parsed.auteur),
    genre: text(parsed.genre),
    annee: parsed.annee == null ? null : text(String(parsed.annee)),
    editeur: text(parsed.editeur),
    pages: Number.isInteger(pages) && pages > 0 ? pages : null,
    resume: text(parsed.resume),
  };
}

function imageParts(front: string, back?: string): Part[] {
  const parts: Part[] = [{ inlineData: { mimeType: "image/jpeg", data: front } }];
  if (back) parts.push({ inlineData: { mimeType: "image/jpeg", data: back } });
  return parts;
}

/**
 * Couverture (+ 4e de couverture si disponible) -> infos du livre. Les champs non
 * lisibles restent null, puis on tente de les compléter par une recherche web.
 */
export async function extractBookInfo(front: string, back?: string): Promise<ExtractedBookInfo> {
  const ai = geminiClient();

  const prompt = `Tu analyses ${back ? "la couverture et la 4e de couverture" : "la couverture"} d'un livre.
Renvoie UNIQUEMENT un objet JSON avec exactement ces clés : ${BOOK_KEYS.join(", ")}.
- "titre" et "auteur" : tels qu'écrits sur le livre.
- "genre" : un genre court en français (ex : Roman, Polar, Science-fiction, Fantasy, Essai,
  Biographie, Développement personnel, Bande dessinée, Jeunesse, Poésie, Histoire...).
- "annee" : année de première publication si tu la connais, sinon null.
- "pages" : nombre entier, ou null.
- "resume" : 3 à 5 phrases en français, sans révéler la fin. Base-toi sur la 4e de couverture
  si elle est visible ; sinon, seulement si tu connais réellement ce livre.
- Si une information est absente ou incertaine, mets null. N'invente jamais.
- Ne renvoie rien d'autre que le JSON.`;

  const response = await ai.models.generateContent({
    model: "gemini-flash-latest",
    contents: [{ role: "user", parts: [{ text: prompt }, ...imageParts(front, back)] }],
    config: { responseMimeType: "application/json" },
  });

  const info = normalize(JSON.parse(response.text ?? "{}"));
  const missing = BOOK_KEYS.filter((key) => info[key] == null);
  if (info.titre && missing.length > 0) {
    return enrichFromWeb(info, missing);
  }
  return info;
}

/** Complète les champs manquants via une recherche Google. Échec silencieux. */
async function enrichFromWeb(
  info: ExtractedBookInfo,
  missing: (keyof ExtractedBookInfo)[],
): Promise<ExtractedBookInfo> {
  try {
    const ai = geminiClient();
    const prompt = `Voici ce qu'on sait d'un livre (lu sur sa couverture) :
${JSON.stringify(info)}
Recherche sur le web des informations fiables sur CE livre précis pour compléter uniquement
ces champs : ${missing.join(", ")}.
Renvoie UNIQUEMENT un objet JSON avec exactement ces clés : ${BOOK_KEYS.join(", ")}.
- Recopie telles quelles les valeurs déjà connues.
- "resume" : 3 à 5 phrases en français, sans révéler la fin.
- "pages" : nombre entier. "annee" : année de première publication.
- Sans information fiable pour un champ, mets null. N'invente jamais.
- Pas de texte, pas de markdown, pas de bloc de code.`;

    const response = await ai.models.generateContent({
      model: "gemini-flash-latest",
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      config: { tools: [{ googleSearch: {} }] },
    });

    const match = (response.text ?? "").match(/\{[\s\S]*\}/);
    if (!match) return info;
    const found = normalize(JSON.parse(match[0]));

    const merged = { ...info };
    for (const key of missing) {
      if (merged[key] == null && found[key] != null) {
        (merged as Record<string, unknown>)[key] = found[key];
      }
    }
    return merged;
  } catch (error) {
    console.error("Erreur enrichissement web (livre):", error);
    return info;
  }
}

/**
 * Génère une photo "de librairie" du livre à partir de la photo de couverture.
 * Mise en scène fixe pour que toute la bibliothèque ait un rendu homogène.
 */
export async function generateBookImage(front: string, back?: string): Promise<string> {
  const ai = geminiClient();

  const prompt = `À partir de ${back ? "ces photos (couverture et 4e de couverture)" : "cette photo de couverture"} d'un vrai livre,
génère une photo PHOTORÉALISTE et élégante de ce même livre.
- Garde fidèlement la couverture : titre, auteur, illustration, couleurs. Ne réinvente pas
  le livre, améliore seulement sa présentation (bien droit, sans reflet ni doigt).
- Mise en scène identique à chaque génération : le livre debout, de face, légèrement
  incliné, posé sur une table en bois clair, fond uni papier crème (#F3EEE3).
- Lumière naturelle douce venant de la gauche, légère ombre portée.
- Aucun texte ajouté, aucun autre objet.
- Cadrage vertical, livre centré, ambiance calme de bibliothèque.`;

  const response = await ai.models.generateContent({
    model: "gemini-3.1-flash-image",
    contents: [{ role: "user", parts: [{ text: prompt }, ...imageParts(front, back)] }],
  });

  const imagePart = response.candidates?.[0]?.content?.parts?.find((part) => part.inlineData);
  if (!imagePart?.inlineData?.data) {
    throw new Error("Gemini n'a renvoyé aucune image générée.");
  }
  return imagePart.inlineData.data;
}
