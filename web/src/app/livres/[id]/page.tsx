import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import BookDetail from "@/components/BookDetail";

export default async function BookDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: book } = await supabase.from("books").select("*").eq("id", id).single();

  if (!book) notFound();

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-4 py-6 sm:px-6 sm:py-8">
      <Link href="/livres" className="mb-6 text-sm text-taupe hover:text-encre">
        ← Retour à la bibliothèque
      </Link>
      <BookDetail book={book} />
    </div>
  );
}
