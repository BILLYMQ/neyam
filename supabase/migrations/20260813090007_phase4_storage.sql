-- NEYA — Phase 4 : Storage — pièces jointes de formation
-- ============================================================
-- Bucket privé `training-assets` pour d'éventuels supports de module
-- (PDF, images) au-delà du texte simple stocké dans `training_modules.content`.
-- Convention de chemin obligatoire : {course_id}/{fichier}.
--
-- Les photos de badge NE créent PAS de nouveau bucket : elles réutilisent
-- le bucket public `avatars` déjà existant (Phase 1) et déjà justifié pour
-- une exposition publique — `issue_badge()` copie
-- `profiles.profile_photo_url` dans `worker_badges.photo_url` au moment de
-- l'émission. Aucune pièce d'identité n'est jamais exposée par ce mécanisme.

insert into storage.buckets (id, name, public)
values ('training-assets', 'training-assets', false)
on conflict (id) do nothing;

create policy "training_assets_select_enrolled_or_staff"
  on storage.objects for select
  using (
    bucket_id = 'training-assets'
    and public.can_access_course_content(((storage.foldername(name))[1])::uuid)
  );

create policy "training_assets_admin_write"
  on storage.objects for insert
  with check (
    bucket_id = 'training-assets'
    and public.is_admin()
  );

create policy "training_assets_admin_update"
  on storage.objects for update
  using (bucket_id = 'training-assets' and public.is_admin());

create policy "training_assets_admin_delete"
  on storage.objects for delete
  using (bucket_id = 'training-assets' and public.is_admin());
