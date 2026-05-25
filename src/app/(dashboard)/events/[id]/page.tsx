import { notFound } from 'next/navigation'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { JoinButton } from '@/components/events/JoinButton'
import { SportBadge } from '@/components/shared/SportBadge'
import { LEVEL_LABELS, LEVEL_COLORS } from '@/types'
import { cn } from '@/lib/utils'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import Image from 'next/image'
import Link from 'next/link'
import { MapPin, Calendar, Users, MessageCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface Props {
  params: Promise<{ id: string }>
}

export default async function EventDetailPage({ params }: Props) {
  const { id } = await params

  const [session, event] = await Promise.all([
    auth(),
    prisma.event.findUnique({
      where: { id },
      include: {
        creator: { select: { id: true, name: true, image: true } },
        participations: {
          include: { user: { select: { id: true, name: true, image: true } } },
          orderBy: { joinedAt: 'asc' },
        },
        _count: { select: { participations: true, messages: true } },
      },
    }),
  ])

  if (!event) notFound()

  const isCreator = session?.user?.id === event.creatorId
  const isParticipant = event.participations.some((p) => p.user.id === session?.user?.id)
  const spotsLeft = event.maxPlayers - event._count.participations
  const isFull = spotsLeft <= 0

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Header */}
      <div className="rounded-2xl border bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <SportBadge sport={event.sport} size="lg" />
            <div>
              <h1 className="text-2xl font-bold">{event.title}</h1>
              <span
                className={cn(
                  'mt-1 inline-block rounded-full px-2.5 py-0.5 text-xs font-medium',
                  LEVEL_COLORS[event.level]
                )}
              >
                {LEVEL_LABELS[event.level]}
              </span>
            </div>
          </div>
          {!isCreator && (
            <JoinButton
              eventId={event.id}
              isParticipant={isParticipant}
              isFull={isFull}
            />
          )}
        </div>

        {event.description && (
          <p className="mb-4 text-muted-foreground">{event.description}</p>
        )}

        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Calendar className="h-4 w-4" />
            {format(new Date(event.date), "EEEE d 'de' MMMM, HH:mm", { locale: es })}
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <MapPin className="h-4 w-4" />
            {event.locationName}
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <Users className="h-4 w-4" />
            {event._count.participations}/{event.maxPlayers} jugadores
            {isFull && <span className="ml-1 text-destructive">(Completo)</span>}
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <MessageCircle className="h-4 w-4" />
            {event._count.messages} mensajes
          </div>
        </div>
      </div>

      {/* Creator */}
      <div className="rounded-2xl border bg-white p-6 shadow-sm">
        <h2 className="mb-4 font-semibold">Organizador</h2>
        <Link href={`/profile/${event.creator.id}`} className="flex items-center gap-3 hover:opacity-80">
          {event.creator.image ? (
            <Image
              src={event.creator.image}
              alt={event.creator.name ?? ''}
              width={40}
              height={40}
              className="rounded-full"
            />
          ) : (
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100 text-green-700 font-semibold">
              {event.creator.name?.[0] ?? '?'}
            </div>
          )}
          <span className="font-medium">{event.creator.name}</span>
        </Link>
      </div>

      {/* Participants */}
      <div className="rounded-2xl border bg-white p-6 shadow-sm">
        <h2 className="mb-4 font-semibold">
          Participantes ({event._count.participations}/{event.maxPlayers})
        </h2>
        <div className="flex flex-wrap gap-3">
          {event.participations.map(({ user }) => (
            <Link key={user.id} href={`/profile/${user.id}`}>
              {user.image ? (
                <Image
                  src={user.image}
                  alt={user.name ?? ''}
                  width={36}
                  height={36}
                  className="rounded-full ring-2 ring-white hover:ring-green-400 transition"
                  title={user.name ?? ''}
                />
              ) : (
                <div
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-200 text-sm font-medium"
                  title={user.name ?? ''}
                >
                  {user.name?.[0] ?? '?'}
                </div>
              )}
            </Link>
          ))}
          {spotsLeft > 0 &&
            Array.from({ length: Math.min(spotsLeft, 5) }).map((_, i) => (
              <div
                key={i}
                className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-dashed border-gray-300 text-gray-400"
              />
            ))}
        </div>
      </div>

      {/* Chat link */}
      {(isParticipant || isCreator) && (
        <Button className="w-full" size="lg" asChild>
          <Link href={`/events/${event.id}/chat`}>
            <MessageCircle className="mr-2 h-4 w-4" />
            Ir al chat del evento
          </Link>
        </Button>
      )}
    </div>
  )
}
