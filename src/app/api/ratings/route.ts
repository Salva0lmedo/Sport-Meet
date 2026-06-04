import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { createRatingSchema } from '@/lib/validations'
import { getIO } from '@/lib/io'

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await req.json()
  const parsed = createRatingSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  }

  const { score, comment, ratedId } = parsed.data

  if (ratedId === session.user.id) {
    return NextResponse.json({ error: 'No puedes valorarte a ti mismo' }, { status: 400 })
  }

  const ratedUser = await prisma.user.findUnique({
    where: { id: ratedId },
    select: { id: true },
  })
  if (!ratedUser) {
    return NextResponse.json({ error: 'Usuario no encontrado' }, { status: 404 })
  }

  try {
    const rating = await prisma.rating.create({
      data: { score, comment, raterId: session.user.id, ratedId },
    })

    await prisma.notification.create({
      data: {
        type: 'NEW_RATING',
        message: `${session.user.name ?? 'Alguien'} te ha valorado con ${score} ★`,
        userId: ratedId,
      },
    })

    getIO()?.to(`user:${ratedId}`).emit('new-notification', {})

    return NextResponse.json(rating, { status: 201 })
  } catch (err: unknown) {
    if (
      typeof err === 'object' &&
      err !== null &&
      'code' in err &&
      (err as { code: string }).code === 'P2002'
    ) {
      return NextResponse.json({ error: 'Ya has valorado a este usuario' }, { status: 409 })
    }
    return NextResponse.json({ error: 'Error al crear valoración' }, { status: 500 })
  }
}
