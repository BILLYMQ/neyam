-- NEYA — Phase 2 : Storage — bucket privé des photos de demandes
-- ============================================================
-- Convention de chemin obligatoire : {client_id}/{request_id}/{fichier}
-- Bucket privé : aucune URL publique permanente, accès uniquement via
-- signed URLs temporaires (voir lib/actions/service-requests.ts).

insert into storage.buckets (id, name, public)
values ('service-request-images', 'service-request-images', false)
on conflict (id) do nothing;

create policy "service_request_images_storage_select"
  on storage.objects for select
  using (
    bucket_id = 'service-request-images'
    and (
      (storage.foldername(name))[1] = auth.uid()::text
      or public.is_admin()
      or exists (
        select 1 from public.missions m
        join public.workers w on w.id = m.worker_id
        where w.profile_id = auth.uid()
          and m.request_id::text = (storage.foldername(name))[2]
      )
    )
  );

create policy "service_request_images_storage_insert"
  on storage.objects for insert
  with check (
    bucket_id = 'service-request-images'
    and (storage.foldername(name))[1] = auth.uid()::text
    and exists (
      select 1 from public.service_requests sr
      where sr.client_id = auth.uid()
        and sr.id::text = (storage.foldername(name))[2]
    )
  );

create policy "service_request_images_storage_delete"
  on storage.objects for delete
  using (
    bucket_id = 'service-request-images'
    and (
      (storage.foldername(name))[1] = auth.uid()::text
      or public.is_admin()
    )
  );
