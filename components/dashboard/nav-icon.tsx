import { NAV_ICON_PATHS, type NavIconKey } from "@/lib/constants";

export function NavIcon({ icon, className }: { icon: NavIconKey; className?: string }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path d={NAV_ICON_PATHS[icon]} stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
