"use client";

import Link from "next/link";
import { useState } from "react";

const inputClass =
  "rounded-md border border-bordure bg-carte px-4 py-2.5 text-sm text-encre placeholder:text-taupe/70 focus:border-or focus:outline-none";

function onlyDigits(value: string) {
  return value.replace(/\D/g, "");
}

export default function ReglagesPage() {
  const [currentPin, setCurrentPin] = useState("");
  const [newPin, setNewPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (newPin !== confirmPin) {
      setStatus("error");
      setError("Les deux nouveaux codes ne correspondent pas.");
      return;
    }

    setStatus("saving");
    const res = await fetch("/api/pin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currentPin, newPin }),
    });

    if (!res.ok) {
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      setStatus("error");
      setError(data.error ?? "Impossible de changer le code.");
      return;
    }

    setStatus("saved");
    setCurrentPin("");
    setNewPin("");
    setConfirmPin("");
  }

  return (
    <div className="flex flex-1 flex-col">
      <header className="flex items-center justify-between gap-2 border-b border-bordure px-4 py-3 sm:px-6 sm:py-4">
        <Link href="/cave" className="text-sm text-taupe hover:text-encre">
          ← Retour
        </Link>
        <h1 className="font-serif text-xl text-bordeaux sm:text-2xl">Réglages</h1>
        <span className="w-12" />
      </header>

      <main className="mx-auto w-full max-w-sm flex-1 px-4 py-6 sm:px-6">
        <h2 className="mb-4 font-serif text-lg text-bordeaux">Changer le code d&apos;accès</h2>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <input
            type="password"
            inputMode="numeric"
            autoComplete="current-password"
            required
            placeholder="Code actuel"
            aria-label="Code actuel"
            value={currentPin}
            onChange={(e) => setCurrentPin(onlyDigits(e.target.value))}
            className={inputClass}
          />
          <input
            type="password"
            inputMode="numeric"
            autoComplete="new-password"
            required
            minLength={4}
            maxLength={12}
            placeholder="Nouveau code (4 à 12 chiffres)"
            aria-label="Nouveau code"
            value={newPin}
            onChange={(e) => setNewPin(onlyDigits(e.target.value))}
            className={inputClass}
          />
          <input
            type="password"
            inputMode="numeric"
            autoComplete="new-password"
            required
            minLength={4}
            maxLength={12}
            placeholder="Confirmer le nouveau code"
            aria-label="Confirmer le nouveau code"
            value={confirmPin}
            onChange={(e) => setConfirmPin(onlyDigits(e.target.value))}
            className={inputClass}
          />
          <button
            type="submit"
            disabled={status === "saving"}
            className="rounded-md bg-bordeaux px-4 py-2.5 text-sm font-medium text-ivoire transition-colors hover:bg-bordeaux-dark disabled:opacity-60"
          >
            {status === "saving" ? "Enregistrement..." : "Enregistrer"}
          </button>
          {status === "error" && <p className="text-sm text-bordeaux">{error}</p>}
          {status === "saved" && (
            <p className="rounded-md bg-green-50 px-4 py-3 text-sm text-green-800">
              Code modifié. Utilise le nouveau code à ta prochaine connexion.
            </p>
          )}
        </form>
      </main>
    </div>
  );
}
