import type { Sport } from '@prisma/client'
import { SPORT_LABELS, SPORT_EMOJIS } from '@/types'
import { cn } from '@/lib/utils'

const SPORT_BG: Record<Sport, string> = {
  FOOTBALL: 'bg-green-500/15 text-green-400',
  BASKETBALL: 'bg-orange-500/15 text-orange-400',
  TENNIS: 'bg-yellow-500/15 text-yellow-400',
  PADEL: 'bg-blue-500/15 text-blue-400',
  VOLLEYBALL: 'bg-purple-500/15 text-purple-400',
  RUNNING: 'bg-red-500/15 text-red-400',
  CYCLING: 'bg-cyan-500/15 text-cyan-400',
  SWIMMING: 'bg-sky-500/15 text-sky-400',
  BADMINTON: 'bg-fuchsia-500/15 text-fuchsia-400',
  OTHER: 'bg-muted text-muted-foreground',
}

interface SportBadgeProps {
  sport: Sport
  size?: 'sm' | 'md' | 'lg'
  showLabel?: boolean
}

export function SportBadge({ sport, size = 'md', showLabel = true }: SportBadgeProps) {
  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-2.5 py-1 text-sm',
    lg: 'px-3 py-1.5 text-base',
  }

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full font-medium',
        SPORT_BG[sport],
        sizeClasses[size]
      )}
    >
      {SPORT_EMOJIS[sport]}
      {showLabel && SPORT_LABELS[sport]}
    </span>
  )
}
