'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Sport, Level } from '@prisma/client'
import { createEventSchema, type CreateEventInput } from '@/lib/validations'
import { SPORT_LABELS, SPORT_EMOJIS, LEVEL_LABELS } from '@/types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { LocationPicker } from '@/components/map/LocationPicker'
import { useToast } from '@/components/ui/use-toast'

export function CreateEventForm() {
  const router = useRouter()
  const { toast } = useToast()
  const [location, setLocation] = useState<{ lat: number; lng: number; name: string } | null>(null)

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<CreateEventInput>({
    resolver: zodResolver(createEventSchema),
    defaultValues: { level: Level.CASUAL, maxPlayers: 10 },
  })

  const onSubmit = async (data: CreateEventInput) => {
    if (!location) {
      toast({ title: 'Selecciona una ubicación en el mapa', variant: 'destructive' })
      return
    }

    const res = await fetch('/api/events', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...data, ...location, locationName: location.name }),
    })

    if (res.ok) {
      const event = await res.json()
      toast({ title: '¡Quedada creada!' })
      router.push(`/events/${event.id}`)
    } else {
      const err = await res.json()
      toast({ title: 'Error al crear la quedada', description: err.error, variant: 'destructive' })
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="rounded-2xl border bg-card p-6 shadow-sm space-y-4">
        <div>
          <Label htmlFor="title">Título *</Label>
          <Input id="title" {...register('title')} placeholder="Ej: Fútbol 7 en el parque" className="mt-1" />
          {errors.title && <p className="mt-1 text-xs text-destructive">{errors.title.message}</p>}
        </div>

        <div>
          <Label htmlFor="description">Descripción</Label>
          <Textarea
            id="description"
            {...register('description')}
            placeholder="Describe la quedada, qué llevar, nivel requerido..."
            rows={3}
            className="mt-1"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label>Deporte *</Label>
            <Select onValueChange={(v) => setValue('sport', v as Sport)}>
              <SelectTrigger className="mt-1">
                <SelectValue placeholder="Selecciona deporte" />
              </SelectTrigger>
              <SelectContent>
                {Object.values(Sport).map((s) => (
                  <SelectItem key={s} value={s}>
                    {SPORT_EMOJIS[s]} {SPORT_LABELS[s]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.sport && <p className="mt-1 text-xs text-destructive">Requerido</p>}
          </div>

          <div>
            <Label>Nivel *</Label>
            <Select defaultValue={Level.CASUAL} onValueChange={(v) => setValue('level', v as Level)}>
              <SelectTrigger className="mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.values(Level).map((l) => (
                  <SelectItem key={l} value={l}>
                    {LEVEL_LABELS[l]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="date">Fecha y hora *</Label>
            <Input id="date" type="datetime-local" {...register('date')} className="mt-1" />
            {errors.date && <p className="mt-1 text-xs text-destructive">{errors.date.message}</p>}
          </div>

          <div>
            <Label htmlFor="maxPlayers">Máximo jugadores *</Label>
            <Input
              id="maxPlayers"
              type="number"
              min={2}
              max={100}
              {...register('maxPlayers', { valueAsNumber: true })}
              className="mt-1"
            />
            {errors.maxPlayers && (
              <p className="mt-1 text-xs text-destructive">{errors.maxPlayers.message}</p>
            )}
          </div>
        </div>
      </div>

      <div className="rounded-2xl border bg-card p-6 shadow-sm">
        <Label className="mb-3 block">Ubicación *</Label>
        <LocationPicker
          onSelect={(loc) => {
            setLocation(loc)
            setValue('latitude', loc.lat)
            setValue('longitude', loc.lng)
            setValue('locationName', loc.name)
          }}
        />
        {location && (
          <p className="mt-2 text-sm text-muted-foreground">📍 {location.name}</p>
        )}
      </div>

      <Button type="submit" className="w-full" size="lg" disabled={isSubmitting}>
        {isSubmitting ? 'Creando...' : 'Crear quedada'}
      </Button>
    </form>
  )
}
