"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { BOOK_STATUSES } from "@/lib/types";

const SELECT_CLASS =
  "w-full min-w-0 appearance-none truncate rounded-full border border-bordure bg-carte py-1.5 pl-3 pr-7 text-xs text-encre focus:border-or focus:outline-none sm:rounded-md sm:pl-3 sm:pr-8 sm:text-sm";

function Chevron() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-taupe"
      aria-hidden="true"
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

export default function BookFilterBar({ genres }: { genres: string[] }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const statut = searchParams.get("statut") ?? "";
  const genre = searchParams.get("genre") ?? "";
  const note = searchParams.get("note") ?? "";

  function updateParam(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set(key, value);
    else params.delete(key);
    router.push(`/livres?${params.toString()}`);
  }

  const selects = [
    { key: "statut", value: statut, label: "Statuts", options: BOOK_STATUSES.map((s) => [s, s]) },
    { key: "genre", value: genre, label: "Genres", options: genres.map((g) => [g, g]) },
    { key: "note", value: note, label: "Notes", options: [1, 2, 3, 4, 5].map((n) => [`${n}`, `${n}★ et +`]) },
  ];

  return (
    <div className="flex flex-col gap-2">
      <div className="grid grid-cols-3 gap-2 sm:flex sm:flex-wrap sm:items-center">
        {selects.map((s) => (
          <div key={s.key} className="relative min-w-0">
            <select
              value={s.value}
              onChange={(e) => updateParam(s.key, e.target.value)}
              className={SELECT_CLASS}
            >
              <option value="">{s.label}</option>
              {s.options.map(([value, text]) => (
                <option key={value} value={value}>
                  {text}
                </option>
              ))}
            </select>
            <Chevron />
          </div>
        ))}
      </div>
      {(statut || genre || note) && (
        <button
          onClick={() => router.push("/livres")}
          className="self-start text-xs text-taupe underline underline-offset-2 hover:text-encre sm:text-sm"
        >
          Effacer les filtres
        </button>
      )}
    </div>
  );
}
