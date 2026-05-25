import { notFound } from 'next/navigation'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { ProfileCard } from '@/components/profile/ProfileCard'
import { EventHistory } from '@/components/profile/EventHistory'

interface Props {
  params: Promise<{ userId: string }>
}

export default async function ProfilePage({ params }: Props) {
  const { userId } = await params

  const [session, user] = await Promise.all([
    auth(),
    prisma.user.findUnique({
      where: { id: userId },
      include: {
        _count: { select: { createdEvents: true, participations: true, ratingsReceived: true } },
        ratingsReceived: { select: { score: true } },
        createdEvents: {
          where: { isActive: true },
          include: { _count: { select: { participations: true } } },
          orderBy: { date: 'desc' },
          take: 10,
        },
        participations: {
          include: {
            event: { include: { _count: { select: { participations: true } } } },
          },
          orderBy: { joinedAt: 'desc' },
          take: 10,
        },
      },
    }),
  ])

  if (!user) notFound()

  const avgRating =
    user.ratingsReceived.length > 0
      ? user.ratingsReceived.reduce((sum, r) => sum + r.score, 0) / user.ratingsReceived.length
      : null

  const isOwn = session?.user?.id === user.id

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <ProfileCard
        user={{ ...user, averageRating: avgRating }}
        isOwn={isOwn}
      />
      <EventHistory
        createdEvents={user.createdEvents}
        joinedEvents={user.participations.map((p) => p.event)}
      />
    </div>
  )
}
