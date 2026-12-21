"use client";

import { useState } from "react";
import { BOOK_STATUSES, type BookStatus } from "@/lib/types";
import StarRating from "@/components/StarRating";

export type BookFormValues = {
  titre: string;
  auteur: string;
  genre: string;
  annee: string;
  editeur: string;
  pages: number | null;
  resume: string;
  statut: BookStatus;
  date_lecture: string;
  note: number;
  avis: string;
  /** Une citation par ligne dans le formulaire. */
  citations: string;
};

export const EMPTY_BOOK: BookFormValues = {
  titre: "",
  auteur: "",
  genre: "",
  annee: "",
  editeur: "",
  pages: null,
  resume: "",
  statut: "Lu",
  date_lecture: "",
  note: 0,
  avis: "",
  citations: "",
};

/** Corps JSON envoyé à l'API à partir des valeurs du formulaire. */
export function bookPayload(values: BookFormValues) {
  return {
    ...values,
    citations: values.citations
      .split("\n")
      .map((c) => c.trim())
      .filter(Boolean),
  };
}

const FIELD =
  "rounded-md border border-bordure bg-carte px-3 py-2 text-encre focus:border-or focus:outline-none";

type BookFormProps = {
  initialValues: BookFormValues;
  imageUrl: string;
  submitLabel: string;
  onSubmit: (values: BookFormValues) => Promise<void>;
  onCancel?: () => void;
  onRegenerateImage?: () => void;
  regeneratingImage?: boolean;
};

export default function BookForm({
  initialValues,
  imageUrl,
  submitLabel,
  onSubmit,
  onCancel,
  onRegenerateImage,
  regeneratingImage,
}: BookFormProps) {
  const [values, setValues] = useState(initialValues);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function update<K extends keyof BookFormValues>(key: K, value: BookFormValues[K]) {
    setValues((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      await onSubmit(values);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Une erreur est survenue");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6 sm:flex-row">
      <div className="w-full shrink-0 sm:w-64">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imageUrl}
          alt={values.titre || "Livre"}
          className="aspect-[3/4] w-full rounded-lg object-cover"
        />
        {onRegenerateImage && (
          <button
            type="button"
            onClick={onRegenerateImage}
            disabled={regeneratingImage}
            className="mt-2 w-full rounded-md border border-bordure px-3 py-2 text-xs font-medium text-taupe hover:border-or hover:text-or disabled:opacity-60"
          >
            {regeneratingImage ? "Régénération..." : "↻ Régénérer la photo"}
          </button>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-3">
        <label className="flex flex-col gap-1 text-sm text-taupe">
          Titre
          <input
            required
            value={values.titre}
            onChange={(e) => update("titre", e.target.value)}
            className={FIELD}
          />
        </label>

        <label className="flex flex-col gap-1 text-sm text-taupe">
          Auteur
          <input
            value={values.auteur}
            onChange={(e) => update("auteur", e.target.value)}
            className={FIELD}
          />
        </label>

        <div className="flex gap-3">
          <label className="flex flex-1 flex-col gap-1 text-sm text-taupe">
            Genre
            <input
              value={values.genre}
              onChange={(e) => update("genre", e.target.value)}
              className={FIELD}
            />
          </label>
          <label className="flex w-24 flex-col gap-1 text-sm text-taupe">
            Année
            <input
              value={values.annee}
              onChange={(e) => update("annee", e.target.value)}
              className={FIELD}
            />
          </label>
        </div>

        <div className="flex gap-3">
          <label className="flex flex-1 flex-col gap-1 text-sm text-taupe">
            Éditeur
            <input
              value={values.editeur}
              onChange={(e) => update("editeur", e.target.value)}
              className={FIELD}
            />
          </label>
          <label className="flex w-24 flex-col gap-1 text-sm text-taupe">
            Pages
            <input
              type="number"
              min="1"
              step="1"
              value={values.pages ?? ""}
              onChange={(e) =>
                update("pages", e.target.value === "" ? null : Math.max(1, Number(e.target.value)))
              }
              className={FIELD}
            />
          </label>
        </div>

        <label className="flex flex-col gap-1 text-sm text-taupe">
          Résumé
          <textarea
            rows={4}
            value={values.resume}
            onChange={(e) => update("resume", e.target.value)}
            className={FIELD}
          />
        </label>

        <div className="flex gap-3">
          <label className="flex flex-1 flex-col gap-1 text-sm text-taupe">
            Statut
            <select
              value={values.statut}
              onChange={(e) => update("statut", e.target.value as BookStatus)}
              className={FIELD}
            >
              {BOOK_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-1 flex-col gap-1 text-sm text-taupe">
            {values.statut === "Lu" ? "Lu le" : "Commencé le"}
            <input
              type="date"
              value={values.date_lecture}
              onChange={(e) => update("date_lecture", e.target.value)}
              className={FIELD}
            />
          </label>
        </div>

        <div className="flex flex-col gap-1 text-sm text-taupe">
          Note
          <StarRating value={values.note} onChange={(n) => update("note", n)} size="lg" />
        </div>

        <label className="flex flex-col gap-1 text-sm text-taupe">
          Mon avis
          <textarea
            rows={3}
            value={values.avis}
            onChange={(e) => update("avis", e.target.value)}
            className={FIELD}
          />
        </label>

        <label className="flex flex-col gap-1 text-sm text-taupe">
          Citations préférées (une par ligne)
          <textarea
            rows={3}
            value={values.citations}
            onChange={(e) => update("citations", e.target.value)}
            className={`${FIELD} font-serif italic`}
          />
        </label>

        {error && <p className="text-sm text-bordeaux">{error}</p>}

        <div className="mt-2 flex gap-3">
          <button
            type="submit"
            disabled={saving}
            className="rounded-md bg-bordeaux px-5 py-2.5 text-sm font-medium text-ivoire hover:bg-bordeaux-dark disabled:opacity-60"
          >
            {saving ? "Enregistrement..." : submitLabel}
          </button>
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="rounded-md border border-bordure px-5 py-2.5 text-sm font-medium text-taupe hover:text-encre"
            >
              Annuler
            </button>
          )}
        </div>
      </div>
    </form>
  );
}
