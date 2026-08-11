-- NEYA — Phase 3 : Storage — bucket privé des preuves de litige
-- ============================================================
-- Convention de chemin obligatoire : {uploader_id}/{dispute_id}/{fichier}
-- Bucket privé : aucune URL publique permanente, accès uniquement via
-- signed URLs temporaires générées côté serveur.

insert into storage.buckets (id, name, public)
values ('dispute-evidence', 'dispute-evidence', false)
on conflict (id) do nothing;

create policy "dispute_evidence_storage_select"
  on storage.objects for select
  using (
    bucket_id = 'dispute-evidence'
    and (
      (storage.foldername(name))[1] = auth.uid()::text
      or public.is_admin()
      or exists (
        select 1 from public.disputes d
        where d.id::text = (storage.foldername(name))[2]
          and (d.opened_by = auth.uid() or d.against_profile_id = auth.uid())
      )
    )
  );

create policy "dispute_evidence_storage_insert"
  on storage.objects for insert
  with check (
    bucket_id = 'dispute-evidence'
    and (storage.foldername(name))[1] = auth.uid()::text
    and exists (
      select 1 from public.disputes d
      where d.id::text = (storage.foldername(name))[2]
        and (d.opened_by = auth.uid() or d.against_profile_id = auth.uid())
    )
  );

create policy "dispute_evidence_storage_delete"
  on storage.objects for delete
  using (
    bucket_id = 'dispute-evidence'
    and (
      (storage.foldername(name))[1] = auth.uid()::text
      or public.is_admin()
    )
  );
