import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import type { UserRole } from "@/types";

function dashboardPathForRole(role: UserRole): string {
  switch (role) {
    case "worker":
      return "/worker";
    case "client":
      return "/client";
    case "admin":
      return "/admin";
    default:
      return "/";
  }
}

/**
 * Point d'échange PKCE pour tous les liens Supabase Auth (confirmation
 * d'email, réinitialisation de mot de passe). Voir getSiteUrl() et
 * lib/actions/auth.ts pour la construction des liens.
 */
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next");

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      if (next) {
        return NextResponse.redirect(`${origin}${next}`);
      }

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("role")
          .eq("id", user.id)
          .single();

        return NextResponse.redirect(
          `${origin}${dashboardPathForRole((profile?.role as UserRole) ?? "client")}`,
        );
      }

      return NextResponse.redirect(`${origin}/connexion`);
    }
  }

  return NextResponse.redirect(`${origin}/connexion?erreur=confirmation`);
}
