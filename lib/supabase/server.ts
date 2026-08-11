import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { Database } from "@/types/database";

/**
 * Client Supabase pour Server Components, Server Actions et Route Handlers.
 * Lit/écrit les cookies de session via le store de cookies Next.js.
 *
 * Dans un Server Component pur, l'écriture de cookies échoue silencieusement
 * (Next.js l'interdit hors Server Action/Route Handler) — c'est pourquoi le
 * middleware se charge du rafraîchissement de session sur chaque requête.
 */
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {
            // Appelé depuis un Server Component : ignoré, le middleware
            // se charge du rafraîchissement de session.
          }
        },
      },
    },
  );
}
