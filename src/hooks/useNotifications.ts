'use client'

import { useEffect, useState, useRef } from 'react'
import { useSession } from 'next-auth/react'
import { getSocket } from '@/lib/socket'
import type { NotificationItem } from '@/types'

export function useNotifications() {
  const { data: session } = useSession()
  const [notifications, setNotifications] = useState<NotificationItem[]>([])
  const [unreadCount, setUnreadCount] = useState(0)
  const socketRef = useRef(getSocket(session?.user?.id))

  useEffect(() => {
    if (!session?.user?.id) return

    fetch('/api/notifications')
      .then((r) => r.json())
      .then((data: NotificationItem[]) => {
        setNotifications(data)
        setUnreadCount(data.filter((n) => !n.read).length)
      })

    const socket = socketRef.current
    socket.connect()
    socket.emit('join-notifications')

    socket.on('new-notification', (notif: NotificationItem) => {
      setNotifications((prev) => [notif, ...prev])
      setUnreadCount((c) => c + 1)
    })

    return () => {
      socket.off('new-notification')
    }
  }, [session?.user?.id])

  const markAllRead = async () => {
    await fetch('/api/notifications/read', { method: 'PUT' })
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
    setUnreadCount(0)
  }

  return { notifications, unreadCount, markAllRead }
}
