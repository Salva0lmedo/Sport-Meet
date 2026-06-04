'use client'

import { useState } from 'react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Send } from 'lucide-react'

interface MessageInputProps {
  onSend: (content: string) => void
  onTyping?: () => void
}

export function MessageInput({ onSend, onTyping }: MessageInputProps) {
  const [value, setValue] = useState('')

  const handleSend = () => {
    if (!value.trim()) return
    onSend(value.trim())
    setValue('')
  }

  return (
    <div className="flex items-center gap-2 border-t p-3">
      <Input
        value={value}
        onChange={(e) => {
          setValue(e.target.value)
          onTyping?.()
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault()
            handleSend()
          }
        }}
        placeholder="Escribe un mensaje..."
        maxLength={1000}
        className="flex-1"
        aria-label="Mensaje"
      />
      <Button
        size="icon"
        onClick={handleSend}
        disabled={!value.trim()}
        aria-label="Enviar mensaje"
      >
        <Send className="h-4 w-4" />
      </Button>
    </div>
  )
}
