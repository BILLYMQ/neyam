-- NEYAM — Phase 5 : Storage — bucket privé des pièces jointes de messagerie
-- ============================================================
-- Convention de chemin obligatoire : {sender_profile_id}/{conversation_id}/{fichier}
-- Bucket privé : aucune URL publique permanente, accès uniquement via
-- signed URLs temporaires générées côté serveur (même convention que
-- `dispute-evidence` en Phase 3).

insert into storage.buckets (id, name, public)
values ('message-attachments', 'message-attachments', false)
on conflict (id) do nothing;

create policy "message_attachments_storage_select"
  on storage.objects for select
  using (
    bucket_id = 'message-attachments'
    and (
      (storage.foldername(name))[1] = auth.uid()::text
      or public.is_admin()
      or exists (
        select 1 from public.conversation_participants cp
        where cp.conversation_id::text = (storage.foldername(name))[2]
          and cp.profile_id = auth.uid()
      )
    )
  );

create policy "message_attachments_storage_insert"
  on storage.objects for insert
  with check (
    bucket_id = 'message-attachments'
    and (storage.foldername(name))[1] = auth.uid()::text
    and exists (
      select 1 from public.conversation_participants cp
      where cp.conversation_id::text = (storage.foldername(name))[2]
        and cp.profile_id = auth.uid()
    )
  );

create policy "message_attachments_storage_delete"
  on storage.objects for delete
  using (
    bucket_id = 'message-attachments'
    and (
      (storage.foldername(name))[1] = auth.uid()::text
      or public.is_admin()
    )
  );
