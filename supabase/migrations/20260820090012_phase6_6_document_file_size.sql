-- NEYAM — Phase 6.6 : taille de fichier affichée dans la liste de documents (§2)
alter table public.candidate_documents add column file_size_bytes integer;
