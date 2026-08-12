import { ImageResponse } from "next/og";

/** Icône PWA 192×192 — référencée par app/manifest.ts. */
export async function GET() {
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
        }}
      >
        <div
          style={{
            display: "flex",
            width: 84,
            height: 84,
            background: "#f5a623",
            borderRadius: "50% 50% 50% 0",
            transform: "rotate(-45deg)",
          }}
        />
      </div>
    ),
    { width: 192, height: 192 },
  );
}
