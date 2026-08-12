-- NEYAM — Phase 5 : activation de Supabase Realtime
-- ============================================================
-- La publication `supabase_realtime` était vide (aucune table configurée) :
-- vérifié en direct via `select * from pg_publication_tables where pubname =
-- 'supabase_realtime'`. Sans cela, les abonnements `postgres_changes` côté
-- client (messagerie, notifications, position en direct) ne reçoivent
-- jamais aucun événement, silencieusement.
alter publication supabase_realtime add table public.conversation_messages;
alter publication supabase_realtime add table public.notifications;
alter publication supabase_realtime add table public.worker_location_shares;
