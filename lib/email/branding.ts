import "server-only";

/**
 * Composants HTML de marque pour de futurs emails transactionnels.
 *
 * ============================================================
 * AUCUN ENVOI D'EMAIL N'EST IMPLÉMENTÉ ICI.
 * ============================================================
 *
 * Ce module prépare uniquement l'identité visuelle (en-tête/pied de page
 * HTML, avec CSS inline requis par les clients mail) pour le jour où un
 * fournisseur d'envoi (Resend, SendGrid, Supabase SMTP personnalisé...)
 * sera branché. Aucun composant React ne peut être utilisé tel quel dans
 * un email — les classes Tailwind ne sont pas supportées par la majorité
 * des clients mail, d'où du HTML+CSS inline classique plutôt qu'un import
 * de <Logo />.
 *
 * Utilisation prévue plus tard :
 *   const html = wrapEmailBody(`<p>Contenu du message…</p>`);
 *   // puis envoi via le fournisseur choisi, avec `html` comme corps.
 */

const NAVY = "#0f2a5c";
const GOLD = "#f5a623";

export function getEmailHeaderHtml(siteUrl: string): string {
  return `
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${NAVY};padding:24px;">
      <tr>
        <td align="center">
          <a href="${siteUrl}" style="text-decoration:none;font-family:Arial,Helvetica,sans-serif;font-size:22px;font-weight:800;letter-spacing:-0.02em;">
            <span style="color:#ffffff;">NE</span><span style="color:${GOLD};">Y</span><span style="color:#ffffff;">AM</span>
          </a>
        </td>
      </tr>
    </table>
  `;
}

export function getEmailFooterHtml(siteUrl: string): string {
  const year = new Date().getFullYear();
  return `
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:20px;">
      <tr>
        <td align="center" style="font-family:Arial,Helvetica,sans-serif;font-size:12px;color:#94a3b8;">
          © ${year} NEYAM — <a href="${siteUrl}" style="color:#94a3b8;">${siteUrl.replace(/^https?:\/\//, "")}</a>
        </td>
      </tr>
    </table>
  `;
}

/** Enveloppe un corps HTML (déjà en CSS inline) entre l'en-tête et le pied de page de marque. */
export function wrapEmailBody(siteUrl: string, bodyHtml: string): string {
  return `<!doctype html>
<html lang="fr">
  <body style="margin:0;background:#f8fafc;font-family:Arial,Helvetica,sans-serif;">
    ${getEmailHeaderHtml(siteUrl)}
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
      <tr>
        <td align="center" style="padding:32px 16px;">
          <table role="presentation" width="480" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:12px;padding:32px;">
            <tr><td style="font-size:14px;color:#0f172a;line-height:1.6;">${bodyHtml}</td></tr>
          </table>
        </td>
      </tr>
    </table>
    ${getEmailFooterHtml(siteUrl)}
  </body>
</html>`;
}
