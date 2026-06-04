'use client'

import { Bell } from 'lucide-react'
import { useNotifications } from '@/hooks/useNotifications'
import { formatRelativeTime } from '@/lib/utils'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import Link from 'next/link'

export function NotificationBell() {
  const { notifications, unreadCount, markAllRead } = useNotifications()

  return (
    <DropdownMenu
      onOpenChange={(open) => {
        if (open && unreadCount > 0) markAllRead()
      }}
    >
      <DropdownMenuTrigger asChild>
        <button
          className="relative rounded-full p-2 transition hover:bg-gray-100"
          aria-label={
            unreadCount > 0 ? `Notificaciones, ${unreadCount} sin leer` : 'Notificaciones'
          }
        >
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <span className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        <div className="px-3 py-2 font-semibold">Notificaciones</div>
        {notifications.length === 0 ? (
          <div className="px-3 py-6 text-center">
            <p className="text-2xl">🔔</p>
            <p className="mt-1 text-sm text-muted-foreground">Sin notificaciones</p>
          </div>
        ) : (
          notifications.slice(0, 10).map((n) => (
            <DropdownMenuItem key={n.id} asChild>
              <Link
                href={n.event ? `/events/${n.event.id}` : '/profile'}
                className={`flex flex-col gap-0.5 px-3 py-2 ${!n.read ? 'bg-green-50' : ''}`}
              >
                <span className="text-sm">{n.message}</span>
                <span className="text-xs text-muted-foreground">
                  {formatRelativeTime(n.createdAt)}
                </span>
              </Link>
            </DropdownMenuItem>
          ))
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
