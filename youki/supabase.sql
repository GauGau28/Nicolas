-- Youki Academy : à exécuter une fois dans Supabase > SQL Editor.
-- N'ajoute que deux tables « youki_ ». Ne modifie rien d'existant.

create table if not exists public.youki_documents (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  id text not null check (length(id) < 80),
  contenu jsonb not null,
  primary key (user_id, id)
);

create table if not exists public.youki_seances (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  chien text not null,
  chien_nom text not null,
  exercice text not null,
  exercice_nom text not null,
  resultat text not null check (resultat in ('ok', 'half', 'stop')),
  duree_s integer not null check (duree_s between 0 and 7200),
  note text not null default '',
  faite_le timestamptz not null default now()
);
create index if not exists youki_seances_idx on public.youki_seances (user_id, chien, faite_le desc);

alter table public.youki_documents enable row level security;
alter table public.youki_seances enable row level security;

revoke all on public.youki_documents, public.youki_seances from anon;
grant select, insert, update, delete on public.youki_documents, public.youki_seances to authenticated;

drop policy if exists "youki_documents_perso" on public.youki_documents;
create policy "youki_documents_perso" on public.youki_documents for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

drop policy if exists "youki_seances_perso" on public.youki_seances;
create policy "youki_seances_perso" on public.youki_seances for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- Note de la séance sur 10
alter table public.youki_seances add column if not exists sur10 smallint check (sur10 between 1 and 10);
