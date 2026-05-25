'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { Sport } from '@prisma/client'
import { SPORT_LABELS, SPORT_EMOJIS } from '@/types'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Button } from '@/components/ui/button'

export function EventFilters() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const update = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString())
    if (value === 'all') {
      params.delete(key)
    } else {
      params.set(key, value)
    }
    router.push(`/explore?${params.toString()}`)
  }

  return (
    <div className="flex items-center gap-2">
      <Select
        defaultValue={searchParams.get('sport') ?? 'all'}
        onValueChange={(v) => update('sport', v)}
      >
        <SelectTrigger className="w-44">
          <SelectValue placeholder="Deporte" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Todos los deportes</SelectItem>
          {Object.values(Sport).map((s) => (
            <SelectItem key={s} value={s}>
              {SPORT_EMOJIS[s]} {SPORT_LABELS[s]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        defaultValue={searchParams.get('level') ?? 'all'}
        onValueChange={(v) => update('level', v)}
      >
        <SelectTrigger className="w-40">
          <SelectValue placeholder="Nivel" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Todos los niveles</SelectItem>
          <SelectItem value="CASUAL">Casual</SelectItem>
          <SelectItem value="INTERMEDIATE">Intermedio</SelectItem>
          <SelectItem value="COMPETITIVE">Competitivo</SelectItem>
        </SelectContent>
      </Select>

      {(searchParams.get('sport') || searchParams.get('level')) && (
        <Button variant="ghost" size="sm" onClick={() => router.push('/explore')}>
          Limpiar
        </Button>
      )}
    </div>
  )
}
