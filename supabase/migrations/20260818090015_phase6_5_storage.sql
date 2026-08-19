-- NEYAM — Phase 6.5 : Storage — pièces jointes de candidature (CV, etc.)
-- ============================================================
-- Convention de chemin obligatoire : {applicant_id}/{application_id}/{fichier}
-- Bucket privé. Ne contient jamais de CNI/passeport (système worker-documents
-- distinct, jamais référencé ici).

insert into storage.buckets (id, name, public)
values ('job-application-documents', 'job-application-documents', false)
on conflict (id) do nothing;

create policy "job_application_documents_storage_select"
  on storage.objects for select
  using (
    bucket_id = 'job-application-documents'
    and (
      (storage.foldername(name))[1] = auth.uid()::text
      or public.is_admin()
      or exists (
        select 1 from public.job_applications ja
        join public.job_posts jp on jp.id = ja.job_post_id
        where ja.id::text = (storage.foldername(name))[2]
          and public.is_company_member(jp.company_id)
      )
    )
  );

create policy "job_application_documents_storage_insert"
  on storage.objects for insert
  with check (
    bucket_id = 'job-application-documents'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "job_application_documents_storage_delete"
  on storage.objects for delete
  using (
    bucket_id = 'job-application-documents'
    and (
      (storage.foldername(name))[1] = auth.uid()::text
      or public.is_admin()
    )
  );
