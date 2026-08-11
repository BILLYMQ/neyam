-- NEYA — Phase 1 : Storage — bucket privé des documents d'identité
-- ============================================================
-- Convention de chemin obligatoire : {profile_id}/{fichier}
-- Le premier segment du chemin doit être l'UUID auth.uid() de l'uploadeur ;
-- c'est ce que vérifient les policies ci-dessous via storage.foldername().
-- Aucune URL publique permanente n'est jamais générée pour ce bucket :
-- l'accès se fait uniquement via des signed URLs temporaires créées côté
-- serveur (voir lib/actions/documents.ts).

insert into storage.buckets (id, name, public)
values ('worker-documents', 'worker-documents', false)
on conflict (id) do nothing;

create policy "worker_documents_storage_select"
  on storage.objects for select
  using (
    bucket_id = 'worker-documents'
    and (
      (storage.foldername(name))[1] = auth.uid()::text
      or public.is_admin()
    )
  );

create policy "worker_documents_storage_insert"
  on storage.objects for insert
  with check (
    bucket_id = 'worker-documents'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "worker_documents_storage_delete"
  on storage.objects for delete
  using (
    bucket_id = 'worker-documents'
    and (
      (storage.foldername(name))[1] = auth.uid()::text
      or public.is_admin()
    )
  );
