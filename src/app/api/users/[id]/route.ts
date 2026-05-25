import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { updateProfileSchema } from '@/lib/validations'

interface Params {
  params: Promise<{ id: string }>
}

export async function GET(_req: NextRequest, { params }: Params) {
  const { id } = await params

  const user = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      email: true,
      image: true,
      bio: true,
      favoriteSports: true,
      createdAt: true,
      _count: {
        select: { createdEvents: true, participations: true, ratingsReceived: true },
      },
      ratingsReceived: { select: { score: true } },
    },
  })

  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 })

  const avgRating =
    user.ratingsReceived.length > 0
      ? user.ratingsReceived.reduce((sum, r) => sum + r.score, 0) / user.ratingsReceived.length
      : null

  return NextResponse.json({ ...user, ratingsReceived: undefined, averageRating: avgRating })
}

export async function PUT(req: NextRequest, { params }: Params) {
  const session = await auth()
  const { id } = await params

  if (!session?.user?.id || session.user.id !== id) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const body = await req.json()
  const parsed = updateProfileSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  }

  const user = await prisma.user.update({
    where: { id },
    data: parsed.data,
    select: { id: true, name: true, email: true, image: true, bio: true, favoriteSports: true },
  })

  return NextResponse.json(user)
}
