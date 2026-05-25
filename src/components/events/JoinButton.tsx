'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { useToast } from '@/components/ui/use-toast'
import { UserPlus, UserMinus, Users } from 'lucide-react'

interface JoinButtonProps {
  eventId: string
  isParticipant: boolean
  isFull: boolean
}

export function JoinButton({ eventId, isParticipant, isFull }: JoinButtonProps) {
  const [loading, setLoading] = useState(false)
  const [joined, setJoined] = useState(isParticipant)
  const router = useRouter()
  const { toast } = useToast()

  const toggle = async () => {
    setLoading(true)
    const method = joined ? 'DELETE' : 'POST'

    const res = await fetch(`/api/events/${eventId}/join`, { method })

    if (res.ok) {
      setJoined(!joined)
      toast({
        title: joined ? 'Has salido de la quedada' : '¡Te has unido!',
        description: joined ? undefined : 'Revisa el chat para coordinar.',
      })
      router.refresh()
    } else {
      const data = await res.json()
      toast({ title: 'Error', description: data.error, variant: 'destructive' })
    }

    setLoading(false)
  }

  if (!joined && isFull) {
    return (
      <Button disabled variant="outline" size="sm">
        <Users className="mr-1.5 h-4 w-4" />
        Completo
      </Button>
    )
  }

  return (
    <Button
      onClick={toggle}
      disabled={loading}
      variant={joined ? 'outline' : 'default'}
      size="sm"
    >
      {joined ? (
        <>
          <UserMinus className="mr-1.5 h-4 w-4" />
          {loading ? 'Saliendo...' : 'Salir'}
        </>
      ) : (
        <>
          <UserPlus className="mr-1.5 h-4 w-4" />
          {loading ? 'Uniéndote...' : 'Unirse'}
        </>
      )}
    </Button>
  )
}
