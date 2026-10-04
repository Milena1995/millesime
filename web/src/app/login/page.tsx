"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [pin, setPin] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "error">("idle");
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("sending");
    setError("");

    const res = await fetch("/auth/pin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pin }),
    });

    if (!res.ok) {
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      setStatus("error");
      setError(data.error ?? "Connexion impossible.");
      setPin("");
      return;
    }

    router.push("/cave");
    router.refresh();
  }

  return (
    <div className="flex flex-1 flex-col items-center justify-center px-6 py-12">
      <div className="w-full max-w-sm text-center">
        <h1 className="font-serif text-4xl text-bordeaux">Millésime</h1>
        <p className="mt-2 text-sm text-taupe">Votre cave, toujours à portée de main.</p>

        <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-3">
          <input
            type="password"
            inputMode="numeric"
            autoComplete="current-password"
            pattern="\d*"
            required
            autoFocus
            placeholder="Code"
            aria-label="Code"
            value={pin}
            onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
            className="rounded-md border border-bordure bg-carte px-4 py-2.5 text-center text-lg tracking-[0.5em] text-encre placeholder:tracking-normal placeholder:text-taupe/70 focus:border-or focus:outline-none"
          />
          <button
            type="submit"
            disabled={status === "sending" || pin.length < 4}
            className="rounded-md bg-bordeaux px-4 py-2.5 text-sm font-medium text-ivoire transition-colors hover:bg-bordeaux-dark disabled:opacity-60"
          >
            {status === "sending" ? "Connexion..." : "Entrer"}
          </button>
          {status === "error" && <p className="text-sm text-bordeaux">{error}</p>}
        </form>
      </div>
    </div>
  );
}
