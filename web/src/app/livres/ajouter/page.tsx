"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import CaptureBox from "@/components/CaptureBox";
import BookForm, { bookPayload, EMPTY_BOOK, type BookFormValues } from "@/components/BookForm";
import { fileToCompressedBase64 } from "@/lib/image";
import type { ExtractedBookInfo } from "@/lib/types";

type Step = "choice" | "capture" | "processing" | "review" | "error" | "manual-capture" | "manual-review";

const PRIMARY =
  "rounded-md bg-bordeaux px-5 py-2.5 text-sm font-medium text-ivoire hover:bg-bordeaux-dark disabled:opacity-40";
const SECONDARY =
  "rounded-md border border-bordure px-5 py-2.5 text-sm font-medium text-taupe hover:text-encre";

export default function AjouterLivrePage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("choice");
  const [credits, setCredits] = useState<number | null>(null);

  const [frontFile, setFrontFile] = useState<File | null>(null);
  const [backFile, setBackFile] = useState<File | null>(null);
  const [frontBase64, setFrontBase64] = useState("");
  const [backBase64, setBackBase64] = useState("");
  const [imageBase64, setImageBase64] = useState("");
  const [extracted, setExtracted] = useState<ExtractedBookInfo | null>(null);
  const [regenerating, setRegenerating] = useState(false);
  const [error, setError] = useState("");
  const [noCredits, setNoCredits] = useState(false);
  const [manualFile, setManualFile] = useState<File | null>(null);

  useEffect(() => {
    fetch("/api/credits")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => setCredits(data?.credits_ia ?? null))
      .catch(() => setCredits(null));
  }, []);

  async function runProcess(front: string, back: string) {
    setStep("processing");
    setError("");
    setNoCredits(false);
    try {
      const res = await fetch("/api/ai/livre", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ front, back: back || undefined }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (data.code === "NO_CREDITS") setNoCredits(true);
        throw new Error(data.error ?? "Le traitement IA a échoué. Réessayez.");
      }
      setExtracted(data.extracted);
      setImageBase64(data.generatedImageBase64);
      setCredits((c) => (c === null ? c : Math.max(0, c - 1)));
      setStep("review");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Une erreur est survenue");
      setStep("error");
    }
  }

  async function handleProcess() {
    if (!frontFile) return;
    setStep("processing");
    try {
      const [front, back] = await Promise.all([
        fileToCompressedBase64(frontFile),
        backFile ? fileToCompressedBase64(backFile) : Promise.resolve(""),
      ]);
      setFrontBase64(front);
      setBackBase64(back);
      await runProcess(front, back);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Une erreur est survenue");
      setStep("error");
    }
  }

  async function handleRegenerateImage() {
    if (!frontBase64) return;
    setRegenerating(true);
    setError("");
    try {
      const res = await fetch("/api/ai/livre-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ front: frontBase64, back: backBase64 || undefined }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "La régénération de l'image a échoué.");
      setImageBase64(data.generatedImageBase64);
      setCredits((c) => (c === null ? c : Math.max(0, c - 1)));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Une erreur est survenue");
    } finally {
      setRegenerating(false);
    }
  }

  async function handleManualContinue() {
    if (!manualFile) return;
    setError("");
    try {
      setImageBase64(await fileToCompressedBase64(manualFile));
      setStep("manual-review");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Une erreur est survenue");
    }
  }

  function handleSwitchToManual() {
    setImageBase64(frontBase64);
    setError("");
    setNoCredits(false);
    setStep("manual-review");
  }

  async function handleSave(values: BookFormValues) {
    const res = await fetch("/api/books", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...bookPayload(values), imageBase64 }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error ?? "Impossible d'enregistrer le livre");
    router.push(`/livres/${data.book.id}`);
  }

  const iaDisabled = credits !== null && credits <= 0;

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col px-4 py-6 sm:px-6 sm:py-8">
      {step === "choice" && (
        <Link href="/livres" className="mb-4 text-sm text-taupe hover:text-encre">
          ← Retour à la bibliothèque
        </Link>
      )}
      {(step === "capture" || step === "manual-capture") && (
        <button
          onClick={() => setStep("choice")}
          className="mb-4 self-start text-sm text-taupe hover:text-encre"
        >
          ← Retour
        </button>
      )}
      <h1 className="font-serif text-xl text-bordeaux sm:text-2xl">Ajouter un livre</h1>

      {step === "choice" && (
        <div className="mt-6 flex flex-col gap-4">
          <p className="text-sm text-taupe">Comment veux-tu ajouter ce livre ?</p>
          <button
            type="button"
            onClick={() => setStep("manual-capture")}
            className="flex flex-col gap-1 rounded-lg border border-bordure bg-carte px-4 py-4 text-left transition-colors hover:border-or"
          >
            <span className="font-serif text-lg text-bordeaux">✍️ Remplir manuellement</span>
            <span className="text-sm text-taupe">
              Ta propre photo et tes informations. Gratuit et illimité.
            </span>
          </button>
          <button
            type="button"
            onClick={() => setStep("capture")}
            disabled={iaDisabled}
            className="flex flex-col gap-1 rounded-lg border border-bordure bg-carte px-4 py-4 text-left transition-colors hover:border-or disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span className="font-serif text-lg text-bordeaux">✨ Utiliser l&apos;IA</span>
            <span className="text-sm text-taupe">
              {credits !== null && credits <= 0
                ? "Crédits IA épuisés : utilise le mode manuel ou achète des crédits."
                : "L'IA lit la couverture, remplit la fiche (auteur, genre, résumé...) et crée une belle photo du livre. 1 crédit."}
            </span>
          </button>
        </div>
      )}

      {step === "capture" && (
        <div className="mt-6 flex flex-col gap-6">
          <div className="grid grid-cols-2 gap-4">
            <CaptureBox label="Couverture" onCapture={setFrontFile} />
            <CaptureBox label="4e de couverture" optional onCapture={setBackFile} />
          </div>
          <p className="text-xs text-taupe">
            Pas de 4e de couverture ? L&apos;IA cherchera le résumé et les détails en ligne à partir du
            titre.
          </p>
          <button onClick={handleProcess} disabled={!frontFile} className={PRIMARY}>
            Analyser le livre
          </button>
        </div>
      )}

      {step === "manual-capture" && (
        <div className="mt-6 flex flex-col gap-6">
          <div className="w-full max-w-xs">
            <CaptureBox label="Photo du livre" onCapture={setManualFile} />
          </div>
          {error && <p className="text-sm text-bordeaux">{error}</p>}
          <button onClick={handleManualContinue} disabled={!manualFile} className={PRIMARY}>
            Continuer
          </button>
        </div>
      )}

      {step === "processing" && (
        <div className="mt-16 flex flex-col items-center gap-4 text-taupe">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-bordure border-t-bordeaux" />
          <p className="font-serif text-sm italic">L&apos;IA feuillette le livre et prépare sa photo...</p>
        </div>
      )}

      {step === "error" && (
        <div className="mt-12 flex flex-col items-center gap-4 text-center">
          <p className="text-sm text-bordeaux">{error}</p>
          <div className="mt-2 flex flex-col gap-3 sm:flex-row">
            {noCredits ? (
              <button onClick={handleSwitchToManual} className={PRIMARY}>
                Remplir manuellement
              </button>
            ) : (
              <button onClick={() => runProcess(frontBase64, backBase64)} className={PRIMARY}>
                Réessayer l&apos;analyse
              </button>
            )}
            <button onClick={() => setStep("capture")} className={SECONDARY}>
              Reprendre les photos
            </button>
          </div>
        </div>
      )}

      {step === "review" && extracted && (
        <div className="mt-6">
          <BookForm
            imageUrl={`data:image/jpeg;base64,${imageBase64}`}
            submitLabel="Ajouter à ma bibliothèque"
            onSubmit={handleSave}
            onCancel={() => setStep("capture")}
            onRegenerateImage={handleRegenerateImage}
            regeneratingImage={regenerating}
            initialValues={{
              ...EMPTY_BOOK,
              titre: extracted.titre ?? "",
              auteur: extracted.auteur ?? "",
              genre: extracted.genre ?? "",
              annee: extracted.annee ?? "",
              editeur: extracted.editeur ?? "",
              pages: extracted.pages,
              resume: extracted.resume ?? "",
            }}
          />
          {error && <p className="mt-3 text-sm text-bordeaux">{error}</p>}
        </div>
      )}

      {step === "manual-review" && (
        <div className="mt-6">
          <BookForm
            imageUrl={`data:image/jpeg;base64,${imageBase64}`}
            submitLabel="Ajouter à ma bibliothèque"
            onSubmit={handleSave}
            onCancel={() => setStep("manual-capture")}
            initialValues={EMPTY_BOOK}
          />
        </div>
      )}
    </div>
  );
}
