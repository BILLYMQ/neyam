"use client";

import { useTransition } from "react";
import { markNotificationReadAction } from "@/lib/actions/notifications";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { formatDate } from "@/lib/utils";
import { cn } from "@/lib/utils";
import type { AppNotification } from "@/types";

function NotificationRow({ notification }: { notification: AppNotification }) {
  const [isPending, startTransition] = useTransition();
  const isUnread = !notification.read_at;

  function handleClick() {
    if (!isUnread) return;
    startTransition(async () => {
      await markNotificationReadAction(notification.id);
    });
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={!isUnread || isPending}
      className={cn(
        "flex w-full flex-col gap-1 border-b border-slate-100 px-5 py-4 text-left last:border-0 sm:px-6",
        isUnread ? "bg-brand-50/50" : "bg-white",
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-slate-900">{notification.title}</p>
        {isUnread && <span className="h-2 w-2 flex-none rounded-full bg-brand-600" />}
      </div>
      {notification.body && <p className="text-sm text-slate-600">{notification.body}</p>}
      <p className="text-xs text-slate-400">{formatDate(notification.created_at)}</p>
    </button>
  );
}

export function NotificationList({ notifications }: { notifications: AppNotification[] }) {
  if (notifications.length === 0) {
    return (
      <Card>
        <CardContent>
          <EmptyState title="Aucune notification pour le moment." />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <div className="divide-y divide-slate-100">
        {notifications.map((notification) => (
          <NotificationRow key={notification.id} notification={notification} />
        ))}
      </div>
    </Card>
  );
}
