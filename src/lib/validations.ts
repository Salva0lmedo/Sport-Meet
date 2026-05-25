import { z } from 'zod'
import { Sport, Level } from '@prisma/client'

export const createEventSchema = z.object({
  title: z.string().min(3, 'Mínimo 3 caracteres').max(100),
  description: z.string().max(500).optional(),
  sport: z.nativeEnum(Sport),
  level: z.nativeEnum(Level),
  date: z.string().refine((d) => new Date(d) > new Date(), {
    message: 'La fecha debe ser futura',
  }),
  locationName: z.string().min(3, 'Selecciona una ubicación'),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  maxPlayers: z.number().int().min(2).max(100),
})

export const updateProfileSchema = z.object({
  name: z.string().min(2).max(50).optional(),
  bio: z.string().max(300).optional(),
  favoriteSports: z.array(z.nativeEnum(Sport)).max(5).optional(),
})

export const createRatingSchema = z.object({
  score: z.number().int().min(1).max(5),
  comment: z.string().max(200).optional(),
  ratedId: z.string().cuid(),
})

export const eventFiltersSchema = z.object({
  sport: z.nativeEnum(Sport).optional(),
  level: z.nativeEnum(Level).optional(),
  lat: z.coerce.number().optional(),
  lng: z.coerce.number().optional(),
  radius: z.coerce.number().min(1).max(100).default(25),
  date: z.string().optional(),
})

export type CreateEventInput = z.infer<typeof createEventSchema>
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>
export type CreateRatingInput = z.infer<typeof createRatingSchema>
export type EventFiltersInput = z.infer<typeof eventFiltersSchema>
