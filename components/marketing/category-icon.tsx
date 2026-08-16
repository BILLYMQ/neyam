const PATHS: Record<string, string> = {
  automobile: "M5 11l1.5-4.5A2 2 0 018.4 5h7.2a2 2 0 011.9 1.5L19 11M5 11h14M5 11a2 2 0 00-2 2v4h2M19 11a2 2 0 012 2v4h-2M7 17a2 2 0 100 4 2 2 0 000-4zM17 17a2 2 0 100 4 2 2 0 000-4z",
  nettoyage: "M9 3h2v3H9V3zM7 7h6l1 13H6L7 7zM4 10h1M4 13h1M4 16h1",
  batiment: "M4 21V9l8-6 8 6v12M9 21v-6h2v6M13 21v-6h2v6M4 9h16",
  plomberie: "M6 3v6a3 3 0 003 3h1v9M14 3v3a3 3 0 003 3v0a3 3 0 003-3V3M17 9v3",
  electricite: "M13 2L4 14h6l-1 8 9-12h-6l1-8z",
  climatisation: "M4 8h16M4 12h16M4 16h16M7 8v8M12 8v8M17 8v8",
  cuisine: "M8 21h8M9 21v-6M15 21v-6M6 10a3 3 0 013-3 3 3 0 016 0 3 3 0 013 3v1a2 2 0 01-2 2H8a2 2 0 01-2-2v-1z",
  education: "M4 5.5A2.5 2.5 0 016.5 3H20v15H6.5A2.5 2.5 0 004 15.5v-10zM4 15.5A2.5 2.5 0 006.5 18H20",
  evenementiel: "M4 21v-7a8 8 0 0116 0v7M12 3v3M4 21h16",
  numerique: "M4 5h16v10H4V5zM2 19h20M9 19l1-4h4l1 4",
  logistique: "M3 7h11v9H3V7zM14 10h4l3 3v3h-7v-6zM6 19a2 2 0 100-4 2 2 0 000 4zM17 19a2 2 0 100-4 2 2 0 000 4z",
  artisanat: "M14.7 6.3a4 4 0 00-5.4 4.7L4 16.3V20h3.7l5.3-5.3a4 4 0 004.7-5.4l-2.6 2.6-2-2 2.6-2.6z",
  electronique: "M9 3h6v4H9V3zM6 7h12v14H6V7zM10 11h4M10 14h4",
  commerce: "M3 9l1-5h16l1 5M4 9v11h16V9M4 9h16M9 13a3 3 0 006 0",
};

const DEFAULT_PATH = "M12 2l3 7h7l-5.5 4.5L18 21l-6-4-6 4 1.5-7.5L2 9h7l3-7z";

export function CategoryIcon({ slug, className }: { slug: string; className?: string }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d={PATHS[slug] ?? DEFAULT_PATH}
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
