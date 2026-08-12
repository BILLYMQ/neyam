"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { signOutAction } from "@/lib/actions/auth";
import { Logo } from "@/components/ui/logo";
import { NotificationBell } from "@/components/notifications/notification-bell";
import { cn, getInitials } from "@/lib/utils";
import type { AppNotification } from "@/types";

interface NavItem {
  label: string;
  href: string;
  enabled: boolean;
}

interface DashboardShellProps {
  navItems: readonly NavItem[];
  roleLabel: string;
  firstName: string;
  lastName: string;
  profileId: string;
  notificationsHref: string;
  initialNotifications: AppNotification[];
  children: ReactNode;
}

export function DashboardShell({
  navItems,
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
    <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
      {navItems.map((item) => {
        const active = pathname === item.href;
        if (!item.enabled) {
          return (
            <span
              key={item.href}
              className="flex cursor-not-allowed items-center justify-between rounded-lg px-3 py-2 text-sm text-slate-400"
              title="Bientôt disponible"
            >
              {item.label}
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
              "block rounded-lg px-3 py-2 text-sm font-medium transition-colors",
              active
                ? "bg-brand-50 text-brand-700"
                : "text-slate-600 hover:bg-slate-50 hover:text-slate-900",
            )}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="flex min-h-screen bg-slate-50">
      <aside className="hidden w-64 flex-none flex-col border-r border-slate-200 bg-white lg:flex">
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
          <aside className="relative flex h-full w-64 flex-col bg-white">
            <div className="flex h-16 items-center border-b border-slate-100 px-5">
              <Logo size={28} />
            </div>
            {nav}
          </aside>
        </div>
      )}

      <div className="flex min-h-screen flex-1 flex-col">
        <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6">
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

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
