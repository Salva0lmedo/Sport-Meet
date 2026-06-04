'use client'

import { useEffect, useState, useRef, useCallback } from 'react'
import { useSession } from 'next-auth/react'
import { getSocket } from '@/lib/socket'
import type { NotificationItem } from '@/types'
import type { Socket } from 'socket.io-client'

export function useNotifications() {
  const { data: session } = useSession()
  const [notifications, setNotifications] = useState<NotificationItem[]>([])
  const [unreadCount, setUnreadCount] = useState(0)
  const socketRef = useRef<Socket | null>(null)

  const fetchNotifications = useCallback(async () => {
    const r = await fetch('/api/notifications')
    if (!r.ok) return
    const data: NotificationItem[] = await r.json()
    setNotifications(data)
    setUnreadCount(data.filter((n) => !n.read).length)
  }, [])

  useEffect(() => {
    if (!session?.user?.id) return

    fetchNotifications()

    const socket = getSocket(session.user.id)
    socketRef.current = socket

    if (!socket) return

    socket.connect()
    socket.emit('join-notifications')

    const onNotification = () => {
      fetchNotifications()
    }

    socket.on('new-notification', onNotification)

    return () => {
      socket.off('new-notification', onNotification)
    }
  }, [session?.user?.id, fetchNotifications])

  const markAllRead = async () => {
    await fetch('/api/notifications/read', { method: 'PUT' })
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
    setUnreadCount(0)
  }

  return { notifications, unreadCount, markAllRead }
}
