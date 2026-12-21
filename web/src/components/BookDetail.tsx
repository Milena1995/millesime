"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Book } from "@/lib/types";
import StarRating from "@/components/StarRating";
import BookForm, { bookPayload, type BookFormValues } from "@/components/BookForm";

function formatDate(date: string) {
  return new Date(`${date}T12:00:00`).toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default function BookDetail({ book }: { book: Book }) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [current, setCurrent] = useState(book);
  const [deleting, setDeleting] = useState(false);

  async function handleUpdate(values: BookFormValues) {
    const res = await fetch(`/api/books/${current.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(bookPayload(values)),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error ?? "Impossible de mettre à jour le livre");
    setCurrent(data.book);
    setEditing(false);
    router.refresh();
  }

  async function handleDelete() {
    if (!confirm("Supprimer ce livre de votre bibliothèque ?")) return;
    setDeleting(true);
    const res = await fetch(`/api/books/${current.id}`, { method: "DELETE" });
    if (res.ok) {
      router.push("/livres");
      router.refresh();
    } else {
      setDeleting(false);
    }
  }

  if (editing) {
    return (
      <BookForm
        imageUrl={current.image_url}
        submitLabel="Enregistrer"
        onSubmit={handleUpdate}
        onCancel={() => setEditing(false)}
        initialValues={{
          titre: current.titre,
          auteur: current.auteur,
          genre: current.genre,
          annee: current.annee,
          editeur: current.editeur,
          pages: current.pages,
          resume: current.resume ?? "",
          statut: current.statut,
          date_lecture: current.date_lecture ?? "",
          note: current.note,
          avis: current.avis ?? "",
          citations: current.citations.join("\n"),
        }}
      />
    );
  }

  const details = [current.genre, current.annee, current.editeur, current.pages && `${current.pages} pages`]
    .filter(Boolean)
    .join(" · ");

  return (
    <div className="flex flex-col gap-6 sm:flex-row">
      <div className="w-full shrink-0 sm:w-72">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={current.image_url}
          alt={current.titre}
          className="aspect-[3/4] w-full rounded-lg object-cover"
        />
      </div>

      <div className="flex flex-1 flex-col gap-3">
        <h1 className="font-serif text-3xl text-encre">{current.titre}</h1>
        {current.auteur && <p className="font-serif text-lg italic text-taupe">{current.auteur}</p>}
        <div className="flex flex-wrap items-center gap-3">
          <span className="rounded-full border border-bordure px-3 py-0.5 text-xs font-medium text-bordeaux">
            {current.statut}
          </span>
          {current.statut === "Lu" && <StarRating value={current.note} size="lg" />}
        </div>
        {details && <p className="text-sm text-taupe">{details}</p>}
        {current.date_lecture && (
          <p className="text-sm text-taupe">
            {current.statut === "Lu" ? "Lu le" : "Commencé le"} {formatDate(current.date_lecture)}
          </p>
        )}

        {current.resume && (
          <div className="mt-2 rounded-md border border-bordure bg-carte p-4">
            <p className="font-serif text-sm text-bordeaux">Résumé</p>
            <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-encre">
              {current.resume}
            </p>
          </div>
        )}

        {current.avis && (
          <div className="mt-2">
            <p className="font-serif text-sm text-bordeaux">Mon avis</p>
            <p className="mt-1 whitespace-pre-wrap text-sm text-encre">{current.avis}</p>
          </div>
        )}

        {current.citations.length > 0 && (
          <div className="mt-2 flex flex-col gap-3">
            <p className="font-serif text-sm text-bordeaux">Citations</p>
            {current.citations.map((citation, i) => (
              <blockquote
                key={i}
                className="border-l-2 border-or pl-3 font-serif text-base italic text-encre"
              >
                « {citation} »
              </blockquote>
            ))}
          </div>
        )}

        <div className="mt-4 flex gap-3">
          <button
            onClick={() => setEditing(true)}
            className="rounded-md border border-bordure px-5 py-2.5 text-sm font-medium text-encre hover:border-or"
          >
            Modifier
          </button>
          <button
            onClick={handleDelete}
            disabled={deleting}
            className="rounded-md px-5 py-2.5 text-sm font-medium text-bordeaux hover:underline disabled:opacity-60"
          >
            {deleting ? "Suppression..." : "Supprimer"}
          </button>
        </div>
      </div>
    </div>
  );
}
