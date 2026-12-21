import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import type { Book } from "@/lib/types";
import BookCard from "@/components/BookCard";
import BookFilterBar from "@/components/BookFilterBar";
import LogoutButton from "@/components/LogoutButton";

type LivresPageProps = {
  searchParams: Promise<{ statut?: string; genre?: string; note?: string; q?: string }>;
};

export default async function LivresPage({ searchParams }: LivresPageProps) {
  const { statut, genre, note } = await searchParams;
  const supabase = await createClient();

  let query = supabase.from("books").select("*").order("created_at", { ascending: false });
  if (statut) query = query.eq("statut", statut);
  if (genre) query = query.eq("genre", genre);
  if (note) query = query.gte("note", Number(note));

  const [{ data: books }, { data: all }] = await Promise.all([
    query,
    supabase.from("books").select("genre, statut"),
  ]);

  const genres = Array.from(new Set((all ?? []).map((b) => b.genre).filter(Boolean))).sort(
    (a, b) => a.localeCompare(b, "fr"),
  );
  const lus = (all ?? []).filter((b) => b.statut === "Lu").length;

  return (
    <div className="flex flex-1 flex-col">
      <header className="flex items-center justify-between gap-2 border-b border-bordure px-4 py-3 sm:px-6 sm:py-4">
        <Link href="/" className="min-w-0">
          <h1 className="truncate font-serif text-xl text-bordeaux sm:text-2xl">Bibliothèque</h1>
        </Link>
        <div className="flex shrink-0 items-center gap-2 sm:gap-4">
          <Link
            href="/cave"
            className="rounded-full px-2.5 py-1.5 text-xs font-medium text-taupe hover:bg-carte hover:text-encre sm:text-sm"
          >
            Cave
          </Link>
          <Link
            href="/livres/ajouter"
            aria-label="Ajouter un livre"
            className="flex items-center justify-center gap-2 rounded-full bg-bordeaux p-2.5 text-ivoire hover:bg-bordeaux-dark sm:rounded-md sm:px-4 sm:py-2 sm:text-sm sm:font-medium"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-5 w-5 sm:h-4 sm:w-4"
              aria-hidden="true"
            >
              <path d="M12 5v14M5 12h14" />
            </svg>
            <span className="hidden sm:inline">Ajouter un livre</span>
          </Link>
          <LogoutButton />
        </div>
      </header>

      <div className="flex flex-col gap-2 border-b border-bordure px-4 py-3 sm:px-6">
        <BookFilterBar genres={genres} />
        {(all?.length ?? 0) > 0 && (
          <p className="text-xs text-taupe">
            {all?.length} livre{(all?.length ?? 0) > 1 ? "s" : ""} · {lus} lu{lus > 1 ? "s" : ""}
          </p>
        )}
      </div>

      <main className="flex-1 px-4 py-6 sm:px-6">
        {!books || books.length === 0 ? (
          <p className="mt-12 text-center font-serif text-sm italic text-taupe">
            Aucun livre pour l&apos;instant. Ajoutez-en un pour commencer votre bibliothèque.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5">
            {books.map((book: Book) => (
              <BookCard key={book.id} book={book} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
