-- Section "Livres" : même principe que les bouteilles (photo de couverture analysée par
-- l'IA, image générée, note et avis), dans une table séparée.
-- Les images générées vont dans le bucket existant "bottle-images", sous <user_id>/livres/.

create table if not exists books (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  titre text not null,
  auteur text not null default '',
  genre text not null default '',
  annee text not null default '',
  editeur text not null default '',
  pages integer check (pages is null or pages > 0),
  resume text,
  statut text not null default 'Lu' check (statut in ('À lire', 'En cours', 'Lu')),
  date_lecture date,
  note smallint not null default 0 check (note between 0 and 5),
  avis text,
  citations text[] not null default '{}',
  image_url text not null,
  created_at timestamptz not null default now()
);

create index if not exists books_user_id_idx on books (user_id);
create index if not exists books_statut_idx on books (statut);
create index if not exists books_genre_idx on books (genre);
create index if not exists books_note_idx on books (note);

-- Row Level Security : chaque utilisatrice ne voit/modifie que ses propres livres.
alter table books enable row level security;

drop policy if exists "Lecture de ses propres livres" on books;
create policy "Lecture de ses propres livres"
  on books for select using ((select auth.uid()) = user_id);

drop policy if exists "Création de ses propres livres" on books;
create policy "Création de ses propres livres"
  on books for insert with check ((select auth.uid()) = user_id);

drop policy if exists "Modification de ses propres livres" on books;
create policy "Modification de ses propres livres"
  on books for update using ((select auth.uid()) = user_id);

drop policy if exists "Suppression de ses propres livres" on books;
create policy "Suppression de ses propres livres"
  on books for delete using ((select auth.uid()) = user_id);
