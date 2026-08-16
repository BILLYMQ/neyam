"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { signOutAction } from "@/lib/actions/auth";
import { Logo } from "@/components/ui/logo";
import { NotificationBell } from "@/components/notifications/notification-bell";
import { NavIcon } from "@/components/dashboard/nav-icon";
import { BottomNav, type BottomNavItem } from "@/components/dashboard/bottom-nav";
import { cn, getInitials } from "@/lib/utils";
import type { AppNotification } from "@/types";
import type { NavGroup } from "@/lib/constants";

interface DashboardShellProps {
  navGroups: readonly NavGroup[];
  bottomNavItems?: readonly BottomNavItem[];
  roleLabel: string;
  firstName: string;
  lastName: string;
  profileId: string;
  notificationsHref: string;
  initialNotifications: AppNotification[];
  children: ReactNode;
}

export function DashboardShell({
  navGroups,
  bottomNavItems,
  roleLabel,
  firstName,
  lastName,
  profileId,
  notificationsHref,
  initialNotifications,
  children,
}: DashboardShellProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const nav = (
    <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-4">
      {navGroups.map((group) => (
        <div key={group.group}>
          <p className="px-3 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
            {group.group}
          </p>
          <div className="mt-1.5 space-y-0.5">
            {group.items.map((item) => {
              const active = pathname === item.href;
              if (!item.enabled) {
                return (
                  <span
                    key={item.href}
                    className="flex cursor-not-allowed items-center justify-between rounded-lg px-3 py-2 text-sm text-slate-400"
                    title="Bientôt disponible"
                  >
                    <span className="flex items-center gap-2.5">
                      <NavIcon icon={item.icon} className="text-slate-300" />
                      {item.label}
                    </span>
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-400">
                      Bientôt
                    </span>
                  </span>
                );
              }
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                    active
                      ? "bg-brand-50 text-brand-700"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900",
                  )}
                >
                  <NavIcon icon={item.icon} className={active ? "text-brand-600" : "text-slate-400"} />
                  {item.label}
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );

  return (
    <div className="flex min-h-screen bg-neyam-surface">
      <aside className="hidden w-64 flex-none flex-col border-r border-neyam-border bg-white lg:flex">
        <div className="flex h-16 items-center border-b border-slate-100 px-5">
          <Logo size={28} />
        </div>
        {nav}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-slate-900/50"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative flex h-full w-72 flex-col bg-white">
            <div className="flex h-16 items-center border-b border-slate-100 px-5">
              <Logo size={28} />
            </div>
            {nav}
          </aside>
        </div>
      )}

      <div className="flex min-h-screen flex-1 flex-col">
        <header className="flex h-16 items-center justify-between border-b border-neyam-border bg-white px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-700 lg:hidden"
              aria-label="Ouvrir le menu"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </button>
            <p className="text-sm font-medium text-slate-500">{roleLabel}</p>
          </div>

          <div className="flex items-center gap-3">
            <NotificationBell
              profileId={profileId}
              notificationsHref={notificationsHref}
              initialNotifications={initialNotifications}
            />
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-100 text-sm font-semibold text-brand-700">
              {getInitials(firstName, lastName)}
            </div>
            <span className="hidden text-sm font-medium text-slate-700 sm:block">
              {firstName} {lastName}
            </span>
            <form action={signOutAction}>
              <button
                type="submit"
                className="text-sm font-medium text-slate-500 hover:text-red-600"
              >
                Déconnexion
              </button>
            </form>
          </div>
        </header>

        <main className={cn("flex-1 p-4 sm:p-6 lg:p-8", bottomNavItems && "pb-20 lg:pb-8")}>
          {children}
        </main>

        {bottomNavItems && <BottomNav items={bottomNavItems} />}
      </div>
    </div>
  );
}
