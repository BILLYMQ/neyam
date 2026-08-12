# Préparation structurelle — future application mobile (React Native / Expo)

Ce document décrit ce qui, dans l'architecture actuelle, facilite déjà une
future application mobile, et ce qu'il faudra construire le moment venu.
**Aucune application mobile n'est créée à ce stade** — ce document est une
préparation, conformément à la Phase 5.

## Ce qui est déjà réutilisable tel quel

- **Toute la logique métier vit en base, pas dans Next.js.** Chaque mutation
  sensible (missions, paiements, formations, badges, messagerie,
  localisation...) passe par une fonction PostgreSQL `SECURITY DEFINER`
  appelée via `supabase.rpc(...)`. Une app React Native utilisant
  `@supabase/supabase-js` appellerait exactement les mêmes fonctions, avec les
  mêmes règles d'autorisation (RLS) — aucune réécriture de logique métier ne
  serait nécessaire.
- **L'authentification Supabase** (JWT, refresh tokens) fonctionne à
  l'identique depuis `@supabase/supabase-js` sur React Native (avec
  `AsyncStorage` comme stockage de session au lieu des cookies SSR).
- **Supabase Realtime** (utilisé en Phase 5 pour la messagerie, les
  notifications et la position en direct) fonctionne nativement depuis le SDK
  JS sur React Native — les mêmes canaux `postgres_changes` seraient
  réutilisables sans changement côté base.
- **Les types TypeScript** (`types/database.ts`, `types/index.ts`) et les
  constantes framework-agnostiques (`lib/constants.ts`,
  `lib/finance/commission.ts`, `lib/design-tokens.ts`) ne dépendent d'aucune
  API Next.js — ils sont copiables tels quels dans un projet Expo, ou
  extractibles dans un package partagé (voir plus bas).
- **La couche d'abstraction cartographique** (`lib/maps/provider.ts`) sépare
  déjà le choix du fournisseur (OpenStreetMap aujourd'hui, Google Maps/Mapbox
  demain) du reste du code : une implémentation mobile n'aurait qu'à fournir
  un composant `MapView` équivalent (ex. `react-native-maps`), sans toucher
  aux appels RPC de localisation.

## Ce qui devra être reconstruit spécifiquement pour le mobile

- **Les Server Actions Next.js (`"use server"`) ne sont pas portables.** Elles
  s'exécutent sur le serveur Next.js ; une app React Native devra appeler
  Supabase directement depuis le client mobile (`supabase.rpc(...)`,
  `supabase.from(...).select(...)`), comme le fait déjà tout composant client
  de ce projet (`components/ui/map-view.tsx`, `components/messaging/*`) — ces
  fichiers-là, non marqués `"use server"`, sont les plus proches du futur code
  mobile.
- **L'UI elle-même** (composants `components/ui/*`, mise en page Tailwind)
  n'est pas réutilisable sur React Native ; seule la logique de données et les
  types le sont. Un écran mobile réimplémente sa propre UI avec les
  composants React Native (ou une bibliothèque comme Tamagui/NativeWind pour
  rapprocher visuellement les deux plateformes).
- **La géolocalisation navigateur** (`navigator.geolocation`, utilisée par
  `components/ui/geolocation-picker.tsx` et
  `components/worker/location-share-toggle.tsx`) devra être remplacée par
  `expo-location`, qui expose une API similaire (position ponctuelle +
  suivi continu) et appellerait les mêmes fonctions RPC
  (`start_location_share`, `update_location_share`, `stop_location_share`).
- **Les notifications push** ne sont pas encore préparées : le centre de
  notifications actuel (Phase 5) est in-app uniquement (Realtime + badge de
  compteur). Une app mobile nécessiterait une table `push_tokens`
  (profile_id, expo_push_token) et un appel à l'API Expo Push depuis la
  fonction `notify()` existante — non implémenté, à prévoir en même temps
  que le développement mobile.
- **Les pièces jointes de messagerie** utilisent `supabase.storage` avec la
  même convention de chemin (`{uploader_id}/{conversation_id}/{fichier}`) —
  directement réutilisable, à condition d'utiliser `expo-image-picker` /
  `expo-document-picker` côté mobile pour produire le `File`/`Blob` à
  uploader.
- **Les icônes et le manifeste PWA** (`app/icon.tsx`, `app/manifest.ts`) sont
  spécifiques au web ; une app Expo définit ses propres icônes/splash via
  `app.json`, en réutilisant les mêmes couleurs de marque
  (`lib/design-tokens.ts`).

## Structure de dépôt recommandée le jour venu

```
neyam/
  apps/
    web/           # ce projet Next.js, inchangé
    mobile/         # future app Expo
  packages/
    core/           # types/, lib/constants.ts, lib/finance/, lib/design-tokens.ts,
                     # lib/maps/provider.ts (partie fournisseur, pas le rendu)
```

Extraire `packages/core` est un refactor mécanique (déplacer des fichiers déjà
sans dépendance Next.js) plutôt qu'une réécriture — il peut être fait en
début de chantier mobile sans toucher à la logique métier.

## Non fait à ce stade

Conformément à la Phase 5, aucune app Expo n'a été initialisée, aucune
dépendance React Native n'a été ajoutée, et aucune table `push_tokens` n'a été
créée. Ce document sert de point de départ pour la phase mobile future.
