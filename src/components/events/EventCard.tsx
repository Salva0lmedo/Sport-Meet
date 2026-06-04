import Link from 'next/link'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { MapPin, Users, Calendar } from 'lucide-react'
import { SportBadge } from '@/components/shared/SportBadge'
import { LEVEL_LABELS, LEVEL_COLORS } from '@/types'
import { cn, getSpotsLeft } from '@/lib/utils'
import type { EventWithDetails } from '@/types'

interface EventCardProps {
  event: EventWithDetails
}

export function EventCard({ event }: EventCardProps) {
  const spotsLeft = getSpotsLeft(event.maxPlayers, event._count.participations)
  const isFull = spotsLeft === 0
  const pct = Math.round((event._count.participations / event.maxPlayers) * 100)

  return (
    <Link href={`/events/${event.id}`}>
      <div className="group rounded-2xl border bg-card p-5 shadow-sm transition hover:border-primary/50 hover:shadow-md">
        <div className="mb-3 flex items-start justify-between gap-2">
          <SportBadge sport={event.sport} size="sm" />
          <span className={cn('rounded-full px-2 py-0.5 text-xs font-medium', LEVEL_COLORS[event.level])}>
            {LEVEL_LABELS[event.level]}
          </span>
        </div>

        <h3 className="mb-2 line-clamp-1 font-semibold transition-colors group-hover:text-primary">
          {event.title}
        </h3>

        {event.description && (
          <p className="mb-3 line-clamp-2 text-sm text-muted-foreground">{event.description}</p>
        )}

        <div className="space-y-1.5 text-xs text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5" />
            {format(new Date(event.date), 'd MMM, HH:mm', { locale: es })}
          </div>
          <div className="flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5" />
            <span className="line-clamp-1">{event.locationName}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Users className="h-3.5 w-3.5" />
            <span className={isFull ? 'font-medium text-destructive' : ''}>
              {isFull
                ? 'Completo'
                : `${spotsLeft} plaza${spotsLeft !== 1 ? 's' : ''} libre${spotsLeft !== 1 ? 's' : ''}`}
            </span>
            <span className="text-muted-foreground/60">
              · {event._count.participations}/{event.maxPlayers}
            </span>
          </div>
        </div>

        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-muted">
          <div
            className={cn(
              'h-full rounded-full transition-all',
              isFull ? 'bg-destructive' : pct >= 75 ? 'bg-yellow-500' : 'bg-primary'
            )}
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>
    </Link>
  )
}
