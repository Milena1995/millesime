export type WineType = "Rouge" | "Blanc" | "Rosé" | "Mousseux" | "Autre";

export interface Bottle {
  id: string;
  user_id: string;
  nom: string;
  type_vin: WineType;
  region: string;
  millesime: string;
  cepage: string;
  prix: number | null;
  note: number;
  notes: string | null;
  quantite: number;
  accords_mets_vins: string[];
  image_url: string;
  created_at: string;
}

export interface BottleInput {
  nom: string;
  type_vin: WineType;
  region: string;
  millesime: string;
  cepage: string;
  prix: number | null;
  note: number;
  notes: string | null;
  quantite: number;
  image_url: string;
}

export interface ExtractedLabelInfo {
  nom: string | null;
  type_vin: WineType | null;
  region: string | null;
  millesime: string | null;
  cepage: string | null;
}

export type BookStatus = "À lire" | "En cours" | "Lu";

export const BOOK_STATUSES: BookStatus[] = ["À lire", "En cours", "Lu"];

export interface Book {
  id: string;
  user_id: string;
  titre: string;
  auteur: string;
  genre: string;
  annee: string;
  editeur: string;
  pages: number | null;
  resume: string | null;
  statut: BookStatus;
  date_lecture: string | null;
  note: number;
  avis: string | null;
  citations: string[];
  image_url: string;
  created_at: string;
}

export interface ExtractedBookInfo {
  titre: string | null;
  auteur: string | null;
  genre: string | null;
  annee: string | null;
  editeur: string | null;
  pages: number | null;
  resume: string | null;
}
