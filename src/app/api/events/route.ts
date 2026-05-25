import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { createEventSchema, eventFiltersSchema } from '@/lib/validations'
import { haversineDistance } from '@/lib/utils'

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl
  const filters = eventFiltersSchema.safeParse(Object.fromEntries(searchParams))

  if (!filters.success) {
    return NextResponse.json({ error: 'Invalid filters' }, { status: 400 })
  }

  const { sport, level, lat, lng, radius, date } = filters.data

  const where: Record<string, unknown> = { isActive: true }
  if (sport) where.sport = sport
  if (level) where.level = level
  if (date) {
    const d = new Date(date)
    where.date = { gte: d, lt: new Date(d.getTime() + 86400000) }
  } else {
    where.date = { gte: new Date() }
  }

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
  })

  if (lat && lng) {
    return NextResponse.json(
      events.filter(
        (e) => haversineDistance(lat, lng, e.latitude, e.longitude) <= (radius ?? 25)
      )
    )
  }

  return NextResponse.json(events)
}

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await req.json()
  const parsed = createEventSchema.safeParse(body)

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  }

  const event = await prisma.event.create({
    data: { ...parsed.data, creatorId: session.user.id },
    include: {
      creator: { select: { id: true, name: true, image: true } },
      _count: { select: { participations: true, messages: true } },
    },
  })

  return NextResponse.json(event, { status: 201 })
}
