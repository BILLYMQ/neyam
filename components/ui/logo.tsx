import { cn } from "@/lib/utils";

/**
 * Marque unique NEYAM — pin de localisation (navy/or) contenant une maison,
 * deux silhouettes et une main ouverte, reproduisant la charte graphique
 * officielle. C'est la SEULE définition du tracé SVG de la marque : toute
 * l'application doit passer par ce composant, jamais par une copie du SVG.
 *
 * Si le fichier vectoriel officiel (Illustrator/Figma) devient disponible,
 * remplacer uniquement le contenu de `<LogoMark />` ci-dessous — l'API du
 * composant (variant/tone/theme) n'a pas besoin de changer.
 */

export type LogoVariant = "horizontal" | "compact" | "icon";
export type LogoTone = "color" | "mono";
export type LogoTheme = "light" | "dark";

export interface LogoProps {
  /** horizontal = icône + nom côte à côte ; compact = icône au-dessus du nom ; icon = icône seule. */
  variant?: LogoVariant;
  /** color = navy/or officiels ; mono = une seule couleur héritée (currentColor), pour usages contraints (impression N&B, favicons monochromes...). */
  tone?: LogoTone;
  /** Adapte le texte du nom et l'accent de l'icône pour rester lisible sur fond clair ou sombre. Sans effet en tone="mono" (hérite déjà de currentColor). */
  theme?: LogoTheme;
  /** Taille de l'icône en pixels (carrée). Le texte s'ajuste proportionnellement. */
  size?: number;
  className?: string;
  /** Texte alternatif pour l'accessibilité ; par défaut "NEYAM". */
  title?: string;
}

const NAVY = "#0f2a5c";
const NAVY_DARK_BG = "#f8fafc";
const GOLD = "#f5a623";

function LogoMark({ tone, theme, size }: { tone: LogoTone; theme: LogoTheme; size: number }) {
  if (tone === "mono") {
    return (
      <svg
        width={size}
        height={size * 1.2}
        viewBox="0 0 200 240"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <path
          d="M100 10C55.8 10 20 45.8 20 90c0 55 80 140 80 140s80-85 80-140c0-44.2-35.8-80-80-80Z"
          fill="currentColor"
        />
        <circle cx="100" cy="90" r="52" fill="white" className="opacity-90" />
        <g stroke="currentColor" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none">
          <path d="M68 82 100 56l32 26" />
          <path d="M76 82v20h48V82" />
        </g>
        <circle cx="86" cy="118" r="10" fill="currentColor" />
        <circle cx="112" cy="122" r="10" fill="currentColor" />
        <path
          d="M60 150c8-10 20-14 30-8l8 6 8-6c10-6 22-2 30 8-6 14-22 22-38 22s-32-8-38-22Z"
          fill="currentColor"
        />
      </svg>
    );
  }

  const navy = theme === "dark" ? NAVY_DARK_BG : NAVY;

  return (
    <svg
      width={size}
      height={size * 1.2}
      viewBox="0 0 200 240"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <clipPath id="neyam-pin-left">
          <rect x="0" y="0" width="100" height="240" />
        </clipPath>
        <clipPath id="neyam-pin-right">
          <rect x="100" y="0" width="100" height="240" />
        </clipPath>
      </defs>

      <path
        d="M100 10C55.8 10 20 45.8 20 90c0 55 80 140 80 140s80-85 80-140c0-44.2-35.8-80-80-80Z"
        fill={navy}
        clipPath="url(#neyam-pin-left)"
      />
      <path
        d="M100 10C55.8 10 20 45.8 20 90c0 55 80 140 80 140s80-85 80-140c0-44.2-35.8-80-80-80Z"
        fill={GOLD}
        clipPath="url(#neyam-pin-right)"
      />

      <circle cx="100" cy="90" r="52" fill="white" />

      <g stroke={navy} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none">
        <path d="M68 82 100 56l32 26" />
        <path d="M76 82v20h48V82" />
      </g>

      <circle cx="86" cy="118" r="10" fill={navy} />
      <circle cx="112" cy="122" r="10" fill={GOLD} />

      <path
        d="M60 150c8-10 20-14 30-8l8 6 8-6c10-6 22-2 30 8-6 14-22 22-38 22s-32-8-38-22Z"
        fill={navy}
      />
    </svg>
  );
}

function Wordmark({ tone, theme }: { tone: LogoTone; theme: LogoTheme }) {
  if (tone === "mono") {
    return <span className="font-extrabold tracking-tight text-current">NEYAM</span>;
  }
  const base = theme === "dark" ? "text-white" : "text-brand-950";
  return (
    <span className={cn("font-extrabold tracking-tight", base)}>
      NE<span style={{ color: GOLD }}>Y</span>AM
    </span>
  );
}

export function Logo({
  variant = "horizontal",
  tone = "color",
  theme = "light",
  size = 36,
  className,
  title = "NEYAM",
}: LogoProps) {
  if (variant === "icon") {
    return (
      <span role="img" aria-label={title} className={cn("inline-flex", className)}>
        <LogoMark tone={tone} theme={theme} size={size} />
      </span>
    );
  }

  if (variant === "compact") {
    return (
      <span
        role="img"
        aria-label={title}
        className={cn("inline-flex flex-col items-center gap-1", className)}
      >
        <LogoMark tone={tone} theme={theme} size={size} />
        <span className="text-sm leading-none">
          <Wordmark tone={tone} theme={theme} />
        </span>
      </span>
    );
  }

  return (
    <span role="img" aria-label={title} className={cn("inline-flex items-center gap-2", className)}>
      <LogoMark tone={tone} theme={theme} size={size} />
      <span className="text-lg leading-none">
        <Wordmark tone={tone} theme={theme} />
      </span>
    </span>
  );
}
