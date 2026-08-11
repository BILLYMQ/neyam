# NEYA

**Votre compétence. Votre opportunité.**

Plateforme camerounaise de mise en relation entre travailleurs, professionnels,
particuliers et entreprises. NEYA permet à des professionnels de créer un profil
vérifié, de déclarer leurs compétences, d'être validés par une administration, puis
(dans les phases suivantes) de recevoir des missions et d'être payés pour leurs
prestations.

Ce dépôt contient la **Phase 1** : fondation technique, authentification et gestion
des rôles. Les missions, paiements, formations, badges physiques et l'IA NEYA ne sont
**pas encore implémentés** — voir [Prochain travail recommandé](#prochain-travail-recommandé--phase-2).

## Stack technique

- [Next.js](https://nextjs.org) 16 (App Router, Server Actions)
- React 19, TypeScript strict
- Tailwind CSS v4
- [Supabase](https://supabase.com) : PostgreSQL, Auth, Storage, Row Level Security
- [Zod](https://zod.dev) pour la validation
- Prévu pour un déploiement sur [Railway](https://railway.app)

Aucun ORM (pas de Prisma) : tous les accès à la base de données passent par le client
Supabase et par des migrations SQL versionnées dans `supabase/migrations/`.

## Installation

```bash
npm install
cp .env.example .env.local
# renseignez .env.local avec les valeurs de votre projet Supabase
npm run dev
```

L'application est servie sur http://localhost:3000.

## Variables d'environnement

Voir `.env.example`. Trois variables sont nécessaires :

| Variable                      | Description                                                           |
| ------------------------------ | ----------------------------------------------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`     | URL du projet Supabase (Project Settings → API)                        |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY`| Clé publique (anon) du projet Supabase                                 |
| `NEXT_PUBLIC_SITE_URL`         | URL publique du site, utilisée pour les liens d'email Supabase Auth     |

Aucune clé secrète (service role) n'est utilisée par l'application : toute la
sécurité repose sur Row Level Security, ce qui permet de ne manipuler que la clé
publique côté serveur comme côté client.

## Supabase — mise en place

1. Créez un projet sur [supabase.com](https://supabase.com).
2. Renseignez `NEXT_PUBLIC_SUPABASE_URL` et `NEXT_PUBLIC_SUPABASE_ANON_KEY` dans
   `.env.local`.
3. Appliquez les migrations (voir ci-dessous).
4. Dans **Authentication → URL Configuration**, ajoutez votre URL de site
   (`NEXT_PUBLIC_SITE_URL`) et l'URL `.../auth/callback` correspondante aux
   **Redirect URLs**.
5. Vérifiez que la confirmation d'email est activée (**Authentication → Providers →
   Email → Confirm email**).

### Migrations

Toutes les migrations sont versionnées dans `supabase/migrations/`. Avec la
[Supabase CLI](https://supabase.com/docs/guides/cli) :

```bash
npx supabase login
npx supabase link --project-ref <votre-project-ref>
npx supabase db push
```

Ou, sans CLI, copiez-collez le contenu de chaque fichier de
`supabase/migrations/` (dans l'ordre numérique) dans le SQL editor de votre projet
Supabase.

Les catégories professionnelles de référence sont incluses dans la migration
`20260810120006_seed_service_categories.sql` (elles sont donc déjà présentes après
application des migrations). `supabase/seed.sql` ne sert qu'au développement local
(`supabase db reset`) et ne crée aucun faux utilisateur.

### Créer le premier compte administrateur

Il n'existe **aucun mot de passe admin codé en dur** et aucune façon de devenir admin
depuis l'interface publique. Pour créer le premier administrateur :

1. Créez un compte normal (client ou worker) via `/inscription`, et confirmez
   l'email.
2. Dans le **SQL editor** de Supabase, exécutez :

   ```sql
   select public.promote_to_admin('email-du-compte@exemple.com');
   ```

   Cette fonction (`supabase/migrations/..._functions_and_triggers.sql`) met à jour
   `role = 'admin'` et `account_status = 'active'` pour le profil correspondant.
   Elle n'est pas exposée via l'API (exécutable uniquement depuis le SQL editor ou un
   rôle privilégié).
3. Reconnectez-vous : le compte a désormais accès à `/admin`.

### Stockage (Storage)

Le bucket privé `worker-documents` est créé par la migration
`20260810120005_storage.sql`. Aucune configuration manuelle n'est nécessaire : les
policies RLS sont incluses dans la migration. Les documents ne sont jamais exposés
via une URL publique — uniquement via des URL signées temporaires générées côté
serveur (`lib/actions/documents.ts`).

## Démarrage / Build

```bash
npm run dev      # développement
npm run lint      # ESLint
npx tsc --noEmit  # vérification TypeScript stricte
npm run build     # build de production
npm run start     # sert le build de production
```

## Déploiement (Railway)

1. Créez un service Railway à partir de ce dépôt.
2. Renseignez les variables d'environnement (`NEXT_PUBLIC_SUPABASE_URL`,
   `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SITE_URL` avec le domaine Railway).
3. Build command : `npm run build` — Start command : `npm run start`.
4. Ajoutez le domaine Railway aux **Redirect URLs** Supabase Auth.

## Structure du projet

```
app/
  (marketing)/        Pages publiques (accueil, services, sécurité, contact...)
  (auth)/              Connexion, inscription, mot de passe oublié...
  auth/callback/        Route handler d'échange de session Supabase (PKCE)
  worker/               Espace travailleur (protégé, rôle worker)
  client/                Espace client (protégé, rôle client)
  admin/                 Administration (protégé, rôle admin)
components/
  ui/                   Design system générique (Button, Card, Field...)
  layout/                Header/Footer publics
  marketing/             Sections de la landing page
  dashboard/              Sidebar/shell partagé worker/client/admin
  worker/, client/, admin/  Composants spécifiques à chaque espace
lib/
  supabase/               Clients Supabase (browser, server, middleware)
  actions/                 Server Actions (auth, profil, compétences, documents, admin)
  validations/              Schémas Zod
  auth/                      Garde-fous de session (requireRole, requireAdmin)
  workers/                    Logique métier (checklist de complétion)
types/                    Types de la base de données et types applicatifs
supabase/migrations/       Migrations SQL (source de vérité du schéma)
```

L'internationalisation n'est pas implémentée en Phase 1 mais le code est organisé
pour permettre son ajout ultérieur : les textes sont regroupés par composant plutôt
que dispersés, et `lib/constants.ts` centralise les libellés partagés.

## Sécurité — principes appliqués

- **Row Level Security activée sur toutes les tables.** Aucune règle d'accès ne
  repose sur le masquage d'un bouton côté interface.
- **Le rôle n'est jamais accepté tel quel depuis le client.** L'inscription publique
  ne peut créer que des comptes `worker` ou `client` — la fonction
  `handle_new_user()` (trigger `SECURITY DEFINER`) revalide et contraint le rôle
  côté base de données, quelle que soit la valeur envoyée par le navigateur.
- **Auto-élévation de privilège impossible** : un trigger (`guard_profile_update`)
  empêche un utilisateur non-admin de modifier son propre `role` ou
  `account_status`, même via une requête forgée.
- **Documents d'identité toujours privés** : bucket Storage non public, accès
  uniquement via URL signées temporaires, policies RLS basées sur le préfixe de
  chemin (`{auth.uid()}/...`).
- **Historique administratif** : les actions sensibles (validation, refus,
  vérification de document...) créent une entrée dans `audit_logs`.

## Fonctionnalités de la Phase 1

- Authentification complète (inscription, connexion, déconnexion, confirmation
  d'email, mot de passe oublié, réinitialisation).
- Création de profil worker, gestion des compétences, upload de documents privés.
- Soumission de candidature avec validation serveur des prérequis.
- Vérification administrative (candidatures, documents, catégories).
- Tableaux de bord worker / client / admin avec navigation complète (fonctions
  futures affichées en « Bientôt disponible »).

## Prochain travail recommandé — Phase 2

- Recherche de professionnels côté client (`/client/trouver`).
- Système de missions et de demandes de service.
- Notifications (in-app a minima).
- Disponibilités des travailleurs.
- Paiements (Orange Money, MTN MoMo) et rémunération.
- Formations, examens, certifications.
- Badge professionnel avec QR Code.
