import Image from 'next/image'
import { formatRelativeTime } from '@/lib/utils'
import { cn } from '@/lib/utils'
import type { MessageWithSender } from '@/types'

interface MessageBubbleProps {
  message: MessageWithSender
  isOwn: boolean
}

export function MessageBubble({ message, isOwn }: MessageBubbleProps) {
  return (
    <div className={cn('flex items-end gap-2', isOwn && 'flex-row-reverse')}>
      {!isOwn && (
        <div className="flex-shrink-0">
          {message.sender.image ? (
            <Image
              src={message.sender.image}
              alt={message.sender.name ?? ''}
              width={28}
              height={28}
              className="rounded-full"
            />
          ) : (
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-gray-200 text-xs font-medium">
              {message.sender.name?.[0] ?? '?'}
            </div>
          )}
        </div>
      )}

      <div className={cn('max-w-[70%] space-y-0.5', isOwn && 'items-end flex flex-col')}>
        {!isOwn && (
          <p className="text-xs font-medium text-muted-foreground px-1">{message.sender.name}</p>
        )}
        <div
          className={cn(
            'rounded-2xl px-3.5 py-2 text-sm',
            isOwn
              ? 'rounded-br-sm bg-green-600 text-white'
              : 'rounded-bl-sm bg-gray-100 text-gray-900'
          )}
        >
          {message.content}
        </div>
        <p className="px-1 text-[10px] text-muted-foreground">
          {formatRelativeTime(message.createdAt)}
        </p>
      </div>
    </div>
  )
}
