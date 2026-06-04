import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function haversineDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLon = ((lon2 - lon1) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

export function formatRelativeTime(date: string | Date): string {
  const d = new Date(date)
  const now = new Date()
  const diff = now.getTime() - d.getTime()
  const isFuture = diff < 0
  const absDiff = Math.abs(diff)

  const mins = Math.floor(absDiff / 60000)
  if (mins < 1) return 'Ahora'

  const prefix = isFuture ? 'En' : 'Hace'
  if (mins < 60) return `${prefix} ${mins}m`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${prefix} ${hours}h`
  const days = Math.floor(hours / 24)
  return `${prefix} ${days}d`
}

export function getSpotsLeft(maxPlayers: number, participations: number): number {
  return Math.max(0, maxPlayers - participations)
}

/** Escapes user-provided strings for safe insertion into HTML contexts. */
export function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')
}
