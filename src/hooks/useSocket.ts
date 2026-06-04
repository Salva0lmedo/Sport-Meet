'use client'

import { useEffect, useRef, useState } from 'react'
import { useSession } from 'next-auth/react'
import { getSocket } from '@/lib/socket'
import type { MessageWithSender } from '@/types'
import type { Socket } from 'socket.io-client'

export function useEventChat(eventId: string, initialMessages: MessageWithSender[] = []) {
  const { data: session } = useSession()
  const [messages, setMessages] = useState<MessageWithSender[]>(initialMessages)
  const [isConnected, setIsConnected] = useState(false)
  const [typingUsers, setTypingUsers] = useState<string[]>([])
  const socketRef = useRef<Socket | null>(null)
  const typingTimer = useRef<ReturnType<typeof setTimeout>>()

  useEffect(() => {
    const socket = getSocket(session?.user?.id)
    socketRef.current = socket

    socket.connect()
    socket.emit('join-event', eventId)

    const onConnect = () => setIsConnected(true)
    const onDisconnect = () => setIsConnected(false)
    const onMessage = (msg: MessageWithSender) => setMessages((prev) => [...prev, msg])
    const onUserTyping = ({ userId }: { userId: string }) => {
      if (userId === session?.user?.id) return
      setTypingUsers((prev) => (prev.includes(userId) ? prev : [...prev, userId]))
    }
    const onStopTyping = ({ userId }: { userId: string }) => {
      setTypingUsers((prev) => prev.filter((id) => id !== userId))
    }

    socket.on('connect', onConnect)
    socket.on('disconnect', onDisconnect)
    socket.on('new-message', onMessage)
    socket.on('user-typing', onUserTyping)
    socket.on('user-stop-typing', onStopTyping)

    return () => {
      socket.emit('leave-event', eventId)
      socket.off('connect', onConnect)
      socket.off('disconnect', onDisconnect)
      socket.off('new-message', onMessage)
      socket.off('user-typing', onUserTyping)
      socket.off('user-stop-typing', onStopTyping)
      clearTimeout(typingTimer.current)
    }
  }, [eventId, session?.user?.id])

  const sendMessage = (content: string) => {
    if (!content.trim() || !socketRef.current) return
    socketRef.current.emit('send-message', { eventId, content })
    clearTimeout(typingTimer.current)
    socketRef.current.emit('stop-typing', { eventId })
  }

  const sendTyping = () => {
    if (!socketRef.current) return
    socketRef.current.emit('typing', { eventId })
    clearTimeout(typingTimer.current)
    typingTimer.current = setTimeout(() => {
      socketRef.current?.emit('stop-typing', { eventId })
    }, 2000)
  }

  return { messages, sendMessage, sendTyping, isConnected, typingUsers }
}
