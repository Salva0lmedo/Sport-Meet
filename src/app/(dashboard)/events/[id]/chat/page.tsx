import { notFound, redirect } from 'next/navigation'
import Link from 'next/link'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { ChatWindow } from '@/components/chat/ChatWindow'
import { ArrowLeft } from 'lucide-react'
import type { MessageWithSender } from '@/types'

interface Props {
  params: Promise<{ id: string }>
}

export default async function EventChatPage({ params }: Props) {
  const session = await auth()
  if (!session?.user?.id) redirect('/login')

  const { id } = await params

  const event = await prisma.event.findUnique({
    where: { id },
    include: { participations: { select: { userId: true } } },
  })

  if (!event) notFound()

  const isAllowed =
    event.creatorId === session.user.id ||
    event.participations.some((p) => p.userId === session.user.id)

  if (!isAllowed) redirect(`/events/${id}`)

  const rawMessages = await prisma.message.findMany({
    where: { eventId: id },
    include: { sender: { select: { id: true, name: true, image: true } } },
    orderBy: { createdAt: 'asc' },
    take: 50,
  })

  const initialMessages: MessageWithSender[] = rawMessages.map((m) => ({
    ...m,
    createdAt: m.createdAt.toISOString(),
  }))

  return (
    <div className="mx-auto flex h-[calc(100vh-5rem)] max-w-2xl flex-col">
      <div className="mb-4 flex items-center gap-3">
        <Link
          href={`/events/${id}`}
          className="flex items-center gap-1 text-muted-foreground transition hover:text-foreground"
          aria-label="Volver al evento"
        >
          <ArrowLeft className="h-4 w-4" />
          <span className="text-sm">Volver</span>
        </Link>
        <h1 className="truncate font-semibold">{event.title}</h1>
      </div>
      <ChatWindow
        eventId={id}
        currentUserId={session.user.id!}
        initialMessages={initialMessages}
      />
    </div>
  )
}
