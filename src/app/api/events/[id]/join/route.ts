import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { getIO } from '@/lib/io'

interface Params {
  params: Promise<{ id: string }>
}

export async function POST(_req: NextRequest, { params }: Params) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = await params
  const userId = session.user.id

  try {
    const result = await prisma.$transaction(async (tx) => {
      const event = await tx.event.findUnique({
        where: { id, isActive: true },
        select: {
          id: true,
          maxPlayers: true,
          creatorId: true,
          title: true,
          _count: { select: { participations: true } },
        },
      })

      if (!event) throw Object.assign(new Error(), { code: 'NOT_FOUND' })
      if (event.creatorId === userId) throw Object.assign(new Error(), { code: 'CREATOR' })
      if (event._count.participations >= event.maxPlayers) {
        throw Object.assign(new Error(), { code: 'FULL' })
      }

      const participation = await tx.participation.create({
        data: { userId, eventId: id },
        include: { user: { select: { id: true, name: true, image: true } } },
      })

      await tx.notification.create({
        data: {
          type: 'EVENT_JOIN',
          message: `${session.user.name ?? 'Alguien'} se ha unido a tu quedada "${event.title}"`,
          userId: event.creatorId,
          eventId: event.id,
        },
      })

      return { participation, creatorId: event.creatorId }
    })

    const io = getIO()
    io?.to(`event:${id}`).emit('participant-joined', result.participation)
    io?.to(`user:${result.creatorId}`).emit('new-notification', {})

    return NextResponse.json(result.participation, { status: 201 })
  } catch (err: unknown) {
    const code = (err as { code?: string })?.code
    if (code === 'NOT_FOUND')
      return NextResponse.json({ error: 'Evento no encontrado o inactivo' }, { status: 404 })
    if (code === 'CREATOR')
      return NextResponse.json({ error: 'El creador no puede unirse' }, { status: 400 })
    if (code === 'FULL')
      return NextResponse.json({ error: 'Evento completo' }, { status: 409 })
    if (code === 'P2002')
      return NextResponse.json({ error: 'Ya eres participante' }, { status: 409 })
    throw err
  }
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = await params

  const deleted = await prisma.participation.deleteMany({
    where: { userId: session.user.id, eventId: id },
  })

  if (deleted.count === 0) {
    return NextResponse.json({ error: 'No eres participante de este evento' }, { status: 404 })
  }

  getIO()?.to(`event:${id}`).emit('participant-left', { userId: session.user.id })

  return NextResponse.json({ success: true })
}
