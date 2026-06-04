'use client'

import { useState } from 'react'
import Image from 'next/image'
import { Star, Trophy, Users } from 'lucide-react'
import { SportBadge } from '@/components/shared/SportBadge'
import { Button } from '@/components/ui/button'
import { RatingModal } from './RatingModal'
import type { Sport } from '@prisma/client'

interface ProfileCardProps {
  user: {
    id: string
    name: string | null
    image: string | null
    bio: string | null
    favoriteSports: Sport[]
    averageRating: number | null
    _count: { createdEvents: number; participations: number; ratingsReceived: number }
  }
  isOwn: boolean
}

export function ProfileCard({ user, isOwn }: ProfileCardProps) {
  const [ratingOpen, setRatingOpen] = useState(false)

  const profileIncomplete = isOwn && (!user.bio || user.favoriteSports.length === 0)

  return (
    <div className="rounded-2xl border bg-white p-6 shadow-sm">
      {profileIncomplete && (
        <div className="mb-4 flex items-center justify-between rounded-xl bg-amber-50 px-4 py-2.5 text-sm text-amber-800">
          <span>Completa tu perfil para que otros te conozcan mejor</span>
          <a href="/profile/edit" className="ml-3 font-medium underline underline-offset-2">
            Editar
          </a>
        </div>
      )}

      <div className="flex items-start gap-5">
        {user.image ? (
          <Image
            src={user.image}
            alt={user.name ?? 'Avatar'}
            width={80}
            height={80}
            className="rounded-full ring-2 ring-green-200"
          />
        ) : (
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-green-100 text-2xl font-bold text-green-700">
            {user.name?.[0] ?? '?'}
          </div>
        )}

        <div className="flex-1">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="text-xl font-bold">{user.name ?? 'Usuario'}</h2>
              {user.averageRating !== null && (
                <div className="mt-1 flex items-center gap-1">
                  <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                  <span className="text-sm font-medium">{user.averageRating.toFixed(1)}</span>
                  <span className="text-xs text-muted-foreground">
                    ({user._count.ratingsReceived} valoraciones)
                  </span>
                </div>
              )}
            </div>
            {!isOwn && (
              <Button size="sm" variant="outline" onClick={() => setRatingOpen(true)}>
                <Star className="mr-1.5 h-4 w-4" />
                Valorar
              </Button>
            )}
          </div>

          {user.bio && (
            <p className="mt-2 text-sm text-muted-foreground">{user.bio}</p>
          )}

          <div className="mt-4 flex gap-6">
            <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <Trophy className="h-4 w-4" />
              <span>
                <strong>{user._count.createdEvents}</strong> organizadas
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <Users className="h-4 w-4" />
              <span>
                <strong>{user._count.participations}</strong> participaciones
              </span>
            </div>
          </div>
        </div>
      </div>

      {user.favoriteSports.length > 0 && (
        <div className="mt-5 flex flex-wrap gap-2">
          {user.favoriteSports.map((sport) => (
            <SportBadge key={sport} sport={sport} size="sm" />
          ))}
        </div>
      )}

      {!isOwn && (
        <RatingModal
          open={ratingOpen}
          onClose={() => setRatingOpen(false)}
          ratedId={user.id}
          ratedName={user.name}
        />
      )}
    </div>
  )
}
