import type { Sport, Level, NotificationType } from '@prisma/client'

export type { Sport, Level, NotificationType }

export interface EventWithDetails {
  id: string
  title: string
  description: string | null
  sport: Sport
  level: Level
  date: string
  locationName: string
  latitude: number
  longitude: number
  maxPlayers: number
  isActive: boolean
  createdAt: string
  creator: {
    id: string
    name: string | null
    image: string | null
  }
  participations: Array<{
    id: string
    user: {
      id: string
      name: string | null
      image: string | null
    }
  }>
  _count: {
    participations: number
    messages: number
  }
}

export interface MessageWithSender {
  id: string
  content: string
  createdAt: string
  sender: {
    id: string
    name: string | null
    image: string | null
  }
}

export interface UserProfile {
  id: string
  name: string | null
  email?: string
  image: string | null
  bio: string | null
  favoriteSports: Sport[]
  createdAt: string
  _count: {
    createdEvents: number
    participations: number
    ratingsReceived: number
  }
  averageRating: number | null
}

export interface NotificationItem {
  id: string
  type: NotificationType
  message: string
  read: boolean
  createdAt: string
  event: {
    id: string
    title: string
  } | null
}

export interface EventFilters {
  sport?: Sport
  level?: Level
  lat?: number
  lng?: number
  radius?: number
  date?: string
}

export const SPORT_LABELS: Record<Sport, string> = {
  FOOTBALL: 'Fútbol',
  BASKETBALL: 'Baloncesto',
  TENNIS: 'Tenis',
  PADEL: 'Pádel',
  VOLLEYBALL: 'Voleibol',
  RUNNING: 'Running',
  CYCLING: 'Ciclismo',
  SWIMMING: 'Natación',
  BADMINTON: 'Bádminton',
  OTHER: 'Otro',
}

export const SPORT_EMOJIS: Record<Sport, string> = {
  FOOTBALL: '⚽',
  BASKETBALL: '🏀',
  TENNIS: '🎾',
  PADEL: '🏓',
  VOLLEYBALL: '🏐',
  RUNNING: '🏃',
  CYCLING: '🚴',
  SWIMMING: '🏊',
  BADMINTON: '🏸',
  OTHER: '🏅',
}

export const LEVEL_LABELS: Record<Level, string> = {
  CASUAL: 'Casual',
  INTERMEDIATE: 'Intermedio',
  COMPETITIVE: 'Competitivo',
}

export const LEVEL_COLORS: Record<Level, string> = {
  CASUAL: 'bg-green-500/15 text-green-400',
  INTERMEDIATE: 'bg-yellow-500/15 text-yellow-400',
  COMPETITIVE: 'bg-red-500/15 text-red-400',
}
