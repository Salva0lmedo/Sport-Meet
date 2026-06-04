'use client'

import { useEffect, useRef } from 'react'
import { useEventChat } from '@/hooks/useSocket'
import { MessageBubble } from './MessageBubble'
import { MessageInput } from './MessageInput'
import type { MessageWithSender } from '@/types'

interface ChatWindowProps {
  eventId: string
  currentUserId: string
  initialMessages: MessageWithSender[]
}

export function ChatWindow({ eventId, currentUserId, initialMessages }: ChatWindowProps) {
  const { messages, sendMessage, sendTyping, isConnected, typingUsers } = useEventChat(
    eventId,
    initialMessages
  )
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  return (
    <div className="flex flex-1 flex-col overflow-hidden rounded-2xl border bg-white shadow-sm">
      {/* Connection status */}
      <div className="flex items-center gap-2 border-b px-4 py-2">
        <div className={`h-2 w-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-gray-400'}`} />
        <span className="text-xs text-muted-foreground">
          {isConnected ? 'Conectado' : 'Reconectando...'}
        </span>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.length === 0 && (
          <div className="flex h-32 flex-col items-center justify-center gap-2 text-muted-foreground">
            <span className="text-3xl">👋</span>
            <span className="text-sm">Sé el primero en escribir algo</span>
          </div>
        )}
        {messages.map((msg) => (
          <MessageBubble key={msg.id} message={msg} isOwn={msg.sender.id === currentUserId} />
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Typing indicator */}
      {typingUsers.length > 0 && (
        <div className="px-4 py-1 text-xs italic text-muted-foreground">
          {typingUsers.length === 1
            ? 'Alguien está escribiendo...'
            : `${typingUsers.length} personas están escribiendo...`}
        </div>
      )}

      <MessageInput onSend={sendMessage} onTyping={sendTyping} />
    </div>
  )
}
