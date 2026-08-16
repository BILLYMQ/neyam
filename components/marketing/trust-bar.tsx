import { Container } from "@/components/ui/container";

const ITEMS = [
  {
    label: "Professionnels vérifiés",
    icon: (
      <path d="M12 3l7 3v6c0 4.5-3 8-7 9-4-1-7-4.5-7-9V6l7-3z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" fill="none" />
    ),
  },
  {
    label: "Compétences évaluées",
    icon: (
      <path d="M9 12l2 2 4-4M12 3l8 4-8 4-8-4 8-4zM4 11l8 4 8-4M4 15l8 4 8-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    ),
  },
  {
    label: "Missions suivies",
    icon: (
      <path d="M9 11l3 3L22 4M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    ),
  },
  {
    label: "Paiements traçables",
    icon: (
      <path d="M3 10h18M6 15h2M3 6h18v12H3V6z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    ),
  },
  {
    label: "Assistance NEYAM",
    icon: (
      <path d="M12 22s8-4 8-10V6l-8-3-8 3v6c0 6 8 10 8 10z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" fill="none" />
    ),
  },
];

export function TrustBar() {
  return (
    <section className="border-b border-neyam-border bg-neyam-surface py-6">
      <Container>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {ITEMS.map((item) => (
            <div key={item.label} className="flex items-center gap-2.5">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" className="flex-none text-brand-600" aria-hidden="true">
                {item.icon}
              </svg>
              <span className="text-xs font-medium text-neyam-text sm:text-sm">{item.label}</span>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
