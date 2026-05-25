import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

interface Params {
  params: Promise<{ id: string }>
}

export async function POST(_req: NextRequest, { params }: Params) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = await params

  const event = await prisma.event.findUnique({
    where: { id },
    include: { _count: { select: { participations: true } } },
  })

  if (!event || !event.isActive) {
    return NextResponse.json({ error: 'Event not found or inactive' }, { status: 404 })
  }

  if (event._count.participations >= event.maxPlayers) {
    return NextResponse.json({ error: 'Event is full' }, { status: 409 })
  }

  if (event.creatorId === session.user.id) {
    return NextResponse.json({ error: 'Creator cannot join own event' }, { status: 400 })
  }

  const participation = await prisma.participation.create({
    data: { userId: session.user.id, eventId: id },
    include: { user: { select: { id: true, name: true, image: true } } },
  })

  await prisma.notification.create({
    data: {
      type: 'EVENT_JOIN',
      message: `${session.user.name ?? 'Alguien'} se ha unido a tu quedada "${event.title}"`,
      userId: event.creatorId,
      eventId: event.id,
    },
  })

  const g = global as unknown as { io?: { to: (r: string) => { emit: (e: string, d: unknown) => void } } }
  g.io?.to(`event:${id}`).emit('participant-joined', participation)
  g.io?.to(`user:${event.creatorId}`).emit('new-notification', {})

  return NextResponse.json(participation, { status: 201 })
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = await params

  await prisma.participation.delete({
    where: { userId_eventId: { userId: session.user.id, eventId: id } },
  })

  const g = global as unknown as { io?: { to: (r: string) => { emit: (e: string, d: unknown) => void } } }
  g.io?.to(`event:${id}`).emit('participant-left', { userId: session.user.id })

  return NextResponse.json({ success: true })
}
