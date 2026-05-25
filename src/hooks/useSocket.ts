'use client'

import { useEffect, useRef, useState } from 'react'
import { useSession } from 'next-auth/react'
import { getSocket } from '@/lib/socket'
import type { MessageWithSender } from '@/types'

export function useEventChat(eventId: string, initialMessages: MessageWithSender[] = []) {
  const { data: session } = useSession()
  const [messages, setMessages] = useState<MessageWithSender[]>(initialMessages)
  const [isConnected, setIsConnected] = useState(false)
  const socketRef = useRef(getSocket(session?.user?.id))

  useEffect(() => {
    const socket = socketRef.current

    socket.connect()
    socket.emit('join-event', eventId)

    socket.on('connect', () => setIsConnected(true))
    socket.on('disconnect', () => setIsConnected(false))
    socket.on('new-message', (msg: MessageWithSender) => {
      setMessages((prev) => [...prev, msg])
    })

    return () => {
      socket.emit('leave-event', eventId)
      socket.off('new-message')
      socket.off('connect')
      socket.off('disconnect')
    }
  }, [eventId])

  const sendMessage = (content: string) => {
    if (!content.trim() || !session?.user?.id) return
    socketRef.current.emit('send-message', { eventId, content })
  }

  return { messages, sendMessage, isConnected }
}
