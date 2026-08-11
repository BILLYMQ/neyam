import "server-only";
import { headers } from "next/headers";

/**
 * URL publique du site, utilisée pour construire les liens de
 * redirection Supabase Auth (confirmation email, réinitialisation de mot
 * de passe). Priorité à NEXT_PUBLIC_SITE_URL (à définir en production,
 * notamment sur Railway) ; à défaut, déduite de l'en-tête `origin` de la
 * requête courante ; à défaut, localhost pour le développement.
 */
export async function getSiteUrl(): Promise<string> {
  if (process.env.NEXT_PUBLIC_SITE_URL) {
    return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  }

  const headerList = await headers();
  const origin = headerList.get("origin");
  if (origin) return origin;

  const host = headerList.get("host");
  if (host) {
    const protocol = host.startsWith("localhost") ? "http" : "https";
    return `${protocol}://${host}`;
  }

  return "http://localhost:3000";
}
