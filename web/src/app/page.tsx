import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import LogoutButton from "@/components/LogoutButton";

/** Accueil : choix de la collection (cave à vins ou bibliothèque). */
export default async function Home() {
  const supabase = await createClient();
  const [{ count: bottles }, { count: books }] = await Promise.all([
    supabase.from("bottles").select("id", { count: "exact", head: true }),
    supabase.from("books").select("id", { count: "exact", head: true }),
  ]);

  return (
    <div className="flex flex-1 flex-col">
      <header className="flex items-center justify-between gap-2 border-b border-bordure px-4 py-3 sm:px-6 sm:py-4">
        <h1 className="font-serif text-xl text-bordeaux sm:text-2xl">Mes collections</h1>
        <div className="flex items-center gap-2 sm:gap-4">
          <Link
            href="/credits"
            className="rounded-full px-2.5 py-1.5 text-xs font-medium text-taupe hover:bg-carte hover:text-encre sm:text-sm"
          >
            Crédits
          </Link>
          <Link
            href="/reglages"
            className="rounded-full px-2.5 py-1.5 text-xs font-medium text-taupe hover:bg-carte hover:text-encre sm:text-sm"
          >
            Réglages
          </Link>
          <LogoutButton />
        </div>
      </header>

      <main className="mx-auto grid w-full max-w-3xl flex-1 content-start gap-4 px-4 py-8 sm:grid-cols-2 sm:px-6">
        <Link
          href="/cave"
          className="flex flex-col gap-2 rounded-xl border border-bordure bg-carte p-6 transition-shadow hover:shadow-md"
        >
          <span className="text-3xl" aria-hidden="true">🍷</span>
          <span className="font-serif text-2xl text-bordeaux">Ma cave</span>
          <span className="text-sm text-taupe">
            {bottles ?? 0} bouteille{(bottles ?? 0) > 1 ? "s" : ""}
          </span>
        </Link>

        <Link
          href="/livres"
          className="theme-livres flex flex-col gap-2 rounded-xl border border-bordure bg-carte p-6 transition-shadow hover:shadow-md"
        >
          <span className="text-3xl" aria-hidden="true">📚</span>
          <span className="font-serif text-2xl text-bordeaux">Ma bibliothèque</span>
          <span className="text-sm text-taupe">
            {books ?? 0} livre{(books ?? 0) > 1 ? "s" : ""}
          </span>
        </Link>
      </main>
    </div>
  );
}
