import { BOOK_STATUSES, type BookStatus } from "@/lib/types";

/** Champs modifiables d'un livre, nettoyés à partir du corps de la requête. */
export function cleanBookFields(body: Record<string, unknown>) {
  const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");
  const optional = (v: unknown) => str(v) || null;
  const pages = Number(body.pages);
  const note = Number(body.note);
  const statut = BOOK_STATUSES.includes(body.statut as BookStatus)
    ? (body.statut as BookStatus)
    : "Lu";
  const citations = Array.isArray(body.citations)
    ? body.citations.map(str).filter(Boolean)
    : [];
  const date = str(body.date_lecture);

  return {
    titre: str(body.titre),
    auteur: str(body.auteur),
    genre: str(body.genre),
    annee: str(body.annee),
    editeur: str(body.editeur),
    pages: Number.isInteger(pages) && pages > 0 ? pages : null,
    resume: optional(body.resume),
    statut,
    date_lecture: /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : null,
    note: Number.isInteger(note) && note >= 0 && note <= 5 ? note : 0,
    avis: optional(body.avis),
    citations,
  };
}
