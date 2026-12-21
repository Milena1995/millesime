import Image from "next/image";
import Link from "next/link";
import type { Book } from "@/lib/types";
import StarRating from "@/components/StarRating";

export default function BookCard({ book }: { book: Book }) {
  return (
    <Link
      href={`/livres/${book.id}`}
      className="group flex flex-col overflow-hidden rounded-lg border border-bordure bg-carte transition-shadow hover:shadow-md"
    >
      <div className="relative aspect-[3/4] w-full bg-ivoire">
        <Image
          src={book.image_url}
          alt={book.titre}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className="object-cover transition-transform group-hover:scale-[1.02]"
        />
        {book.statut !== "Lu" && (
          <span className="absolute right-2 top-2 rounded-full bg-bordeaux/90 px-2 py-0.5 text-xs font-medium text-ivoire">
            {book.statut}
          </span>
        )}
      </div>
      <div className="flex flex-col gap-1 p-3">
        <p className="font-serif text-base leading-tight text-encre">{book.titre}</p>
        <p className="text-xs italic text-taupe">{book.auteur || "Auteur inconnu"}</p>
        {book.statut === "Lu" && <StarRating value={book.note} size="sm" />}
      </div>
    </Link>
  );
}
