/** Toute la section Livres prend l'ambiance bibliothèque (voir .theme-livres dans globals.css). */
export default function LivresLayout({ children }: { children: React.ReactNode }) {
  return <div className="theme-livres flex flex-1 flex-col">{children}</div>;
}
