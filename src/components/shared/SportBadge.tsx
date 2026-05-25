import type { Sport } from '@prisma/client'
import { SPORT_LABELS, SPORT_EMOJIS } from '@/types'
import { cn } from '@/lib/utils'

const SPORT_BG: Record<Sport, string> = {
  FOOTBALL: 'bg-green-100 text-green-800',
  BASKETBALL: 'bg-orange-100 text-orange-800',
  TENNIS: 'bg-yellow-100 text-yellow-800',
  PADEL: 'bg-blue-100 text-blue-800',
  VOLLEYBALL: 'bg-purple-100 text-purple-800',
  RUNNING: 'bg-red-100 text-red-800',
  CYCLING: 'bg-cyan-100 text-cyan-800',
  SWIMMING: 'bg-sky-100 text-sky-800',
  BADMINTON: 'bg-fuchsia-100 text-fuchsia-800',
  OTHER: 'bg-gray-100 text-gray-800',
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
