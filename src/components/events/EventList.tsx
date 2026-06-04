import { prisma } from '@/lib/prisma'
import { eventFiltersSchema } from '@/lib/validations'
import { haversineDistance } from '@/lib/utils'
import { EventCard } from './EventCard'
import type { EventWithDetails } from '@/types'
import type { Sport, Level } from '@prisma/client'

interface EventListProps {
  searchParams: Record<string, string | undefined>
}

export async function EventList({ searchParams }: EventListProps) {
  const filters = eventFiltersSchema.safeParse(searchParams)
  const { sport, level, lat, lng, radius, date } = filters.success
    ? filters.data
    : { sport: undefined, level: undefined, lat: undefined, lng: undefined, radius: 25, date: undefined }

  const where: Record<string, unknown> = { isActive: true }

  if (date) {
    const d = new Date(date)
    where.date = { gte: d, lt: new Date(d.getTime() + 86400000) }
  } else {
    where.date = { gte: new Date() }
  }

  if (sport) where.sport = sport as Sport
  if (level) where.level = level as Level

  const events = await prisma.event.findMany({
    where,
    include: {
      creator: { select: { id: true, name: true, image: true } },
      participations: {
        include: { user: { select: { id: true, name: true, image: true } } },
      },
      _count: { select: { participations: true, messages: true } },
    },
    orderBy: { date: 'asc' },
    take: 200,
  })

  const filtered: EventWithDetails[] =
    lat && lng
      ? events
          .filter((e) => haversineDistance(lat, lng, e.latitude, e.longitude) <= (radius ?? 25))
          .map((e) => ({ ...e, date: e.date.toISOString(), createdAt: e.createdAt.toISOString() }))
      : events.map((e) => ({ ...e, date: e.date.toISOString(), createdAt: e.createdAt.toISOString() }))

  if (filtered.length === 0) {
    return (
      <div className="flex h-64 flex-col items-center justify-center gap-3 rounded-2xl border bg-white text-muted-foreground">
        <span className="text-4xl">🔍</span>
        <p className="text-sm">No hay quedadas con estos filtros</p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {filtered.map((event) => (
        <EventCard key={event.id} event={event} />
      ))}
    </div>
  )
}
