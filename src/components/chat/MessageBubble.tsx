import Image from 'next/image'
import { formatRelativeTime, cn } from '@/lib/utils'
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
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-muted text-xs font-medium">
              {message.sender.name?.[0] ?? '?'}
            </div>
          )}
        </div>
      )}

      <div className={cn('max-w-[70%] space-y-0.5', isOwn && 'items-end flex flex-col')}>
        {!isOwn && (
          <p className="px-1 text-xs font-medium text-muted-foreground">{message.sender.name}</p>
        )}
        <div
          className={cn(
            'rounded-2xl px-3.5 py-2 text-sm',
            isOwn
              ? 'rounded-br-sm bg-primary text-primary-foreground'
              : 'rounded-bl-sm bg-secondary text-secondary-foreground'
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
