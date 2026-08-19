-- NEYAM — Phase 6.6 : Storage — pièces jointes messagerie emploi
-- ============================================================
-- Convention de chemin : {sender_id}/{conversation_id}/{fichier}, identique
-- au bucket message-attachments de Phase 5. Bucket privé, Signed URL
-- uniquement, aucun exécutable (liste blanche MIME appliquée côté serveur
-- dans la validation Zod, pas dans Storage — Postgres ne filtre pas les
-- extensions).

insert into storage.buckets (id, name, public)
values ('job-message-attachments', 'job-message-attachments', false)
on conflict (id) do nothing;

create policy "job_message_attachments_storage_select"
  on storage.objects for select
  using (
    bucket_id = 'job-message-attachments'
    and (
      public.is_admin()
      or exists (
        select 1 from public.job_conversations jc
        where jc.id::text = (storage.foldername(name))[2]
          and public.is_job_conversation_participant(jc.id, auth.uid())
      )
    )
  );

create policy "job_message_attachments_storage_insert"
  on storage.objects for insert
  with check (
    bucket_id = 'job-message-attachments'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
