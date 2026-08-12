import { ImageResponse } from "next/og";

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

/**
 * Favicon généré dynamiquement (remplace app/favicon.ico). À cette taille,
 * une version simplifiée de la marque (carré arrondi navy/or) reste plus
 * lisible que le pin détaillé de <Logo /> — cohérent avec l'usage standard
 * des favicons.
 */
export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#0f2a5c",
          borderRadius: 7,
        }}
      >
        <div
          style={{
            display: "flex",
            width: 14,
            height: 14,
            background: "#f5a623",
            borderRadius: "50% 50% 50% 0",
            transform: "rotate(-45deg)",
          }}
        />
      </div>
    ),
    { ...size },
  );
}
