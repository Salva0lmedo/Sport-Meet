import Link from 'next/link'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { SportBadge } from '@/components/shared/SportBadge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import type { Sport, Level } from '@prisma/client'

interface EventItem {
  id: string
  title: string
  sport: Sport
  level: Level
  date: Date
  maxPlayers: number
  _count: { participations: number }
}

interface EventHistoryProps {
  createdEvents: EventItem[]
  joinedEvents: EventItem[]
}

export function EventHistory({ createdEvents, joinedEvents }: EventHistoryProps) {
  return (
    <div className="rounded-2xl border bg-white p-6 shadow-sm">
      <Tabs defaultValue="created">
        <TabsList className="mb-4">
          <TabsTrigger value="created">
            Organizadas ({createdEvents.length})
          </TabsTrigger>
          <TabsTrigger value="joined">
            Participadas ({joinedEvents.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="created">
          <EventItems events={createdEvents} />
        </TabsContent>

        <TabsContent value="joined">
          <EventItems events={joinedEvents} />
        </TabsContent>
      </Tabs>
    </div>
  )
}

function EventItems({ events }: { events: EventItem[] }) {
  if (events.length === 0) {
    return <p className="py-6 text-center text-sm text-muted-foreground">Sin quedadas aún</p>
  }

  return (
    <div className="space-y-3">
      {events.map((event) => (
        <Link key={event.id} href={`/events/${event.id}`}>
          <div className="flex items-center justify-between rounded-xl border p-3 hover:border-green-400 transition">
            <div className="flex items-center gap-3">
              <SportBadge sport={event.sport} size="sm" showLabel={false} />
              <div>
                <p className="font-medium text-sm line-clamp-1">{event.title}</p>
                <p className="text-xs text-muted-foreground">
                  {format(new Date(event.date), "d MMM yyyy, HH:mm", { locale: es })}
                </p>
              </div>
            </div>
            <span className="text-xs text-muted-foreground">
              {event._count.participations}/{event.maxPlayers}
            </span>
          </div>
        </Link>
      ))}
    </div>
  )
}
