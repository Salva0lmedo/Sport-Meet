'use client'

import { useEffect, useRef, useState } from 'react'
import mapboxgl from 'mapbox-gl'
import 'mapbox-gl/dist/mapbox-gl.css'
import { useGeolocation } from '@/hooks/useGeolocation'
import type { EventWithDetails } from '@/types'
import { SPORT_EMOJIS, SPORT_LABELS } from '@/types'
import { escapeHtml } from '@/lib/utils'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'

mapboxgl.accessToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN!

interface EventMapProps {
  searchParams: Record<string, string | undefined>
}

export function EventMap({ searchParams }: EventMapProps) {
  const mapContainer = useRef<HTMLDivElement>(null)
  const map = useRef<mapboxgl.Map | null>(null)
  const markersRef = useRef<mapboxgl.Marker[]>([])
  const [events, setEvents] = useState<EventWithDetails[]>([])
  const { lat, lng } = useGeolocation()

  useEffect(() => {
    const params = new URLSearchParams()
    if (searchParams.sport) params.set('sport', searchParams.sport)
    if (searchParams.level) params.set('level', searchParams.level)
    if (lat && lng) {
      params.set('lat', String(lat))
      params.set('lng', String(lng))
      params.set('radius', searchParams.radius ?? '25')
    }

    fetch(`/api/events?${params.toString()}`)
      .then((r) => r.json())
      .then(setEvents)
      .catch(() => {})
  }, [searchParams, lat, lng])

  useEffect(() => {
    if (!mapContainer.current || map.current) return

    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/mapbox/streets-v12',
      center: [lng ?? -3.7038, lat ?? 40.4168],
      zoom: 12,
    })

    map.current.addControl(new mapboxgl.NavigationControl(), 'top-right')

    if (lat && lng) {
      new mapboxgl.Marker({ color: '#22c55e' })
        .setLngLat([lng, lat])
        .setPopup(
          new mapboxgl.Popup().setHTML('<p class="text-sm font-medium p-2">Tu ubicación</p>')
        )
        .addTo(map.current)
    }

    return () => {
      map.current?.remove()
      map.current = null
    }
  }, [lat, lng])

  useEffect(() => {
    if (!map.current) return

    markersRef.current.forEach((m) => m.remove())
    markersRef.current = []

    events.forEach((event) => {
      const el = document.createElement('div')
      el.className = 'cursor-pointer text-2xl hover:scale-125 transition-transform'
      el.textContent = SPORT_EMOJIS[event.sport]

      const spotsLeft = event.maxPlayers - event._count.participations
      const safeTitle = escapeHtml(event.title)
      const safeSport = escapeHtml(SPORT_LABELS[event.sport])
      const safeDate = escapeHtml(format(new Date(event.date), 'd MMM, HH:mm', { locale: es }))
      const safeEventId = escapeHtml(event.id)

      const popup = new mapboxgl.Popup({ offset: 25, maxWidth: '280px' }).setHTML(`
        <div class="p-3">
          <p class="font-semibold text-sm mb-1">${safeTitle}</p>
          <p class="text-xs text-gray-500 mb-1">${safeSport} · ${safeDate}</p>
          <p class="text-xs ${spotsLeft === 0 ? 'text-red-500' : 'text-green-600'}">
            ${spotsLeft === 0 ? 'Completo' : `${spotsLeft} plaza${spotsLeft !== 1 ? 's' : ''} libre${spotsLeft !== 1 ? 's' : ''}`}
          </p>
          <a href="/events/${safeEventId}" class="mt-2 block text-center text-xs font-medium text-green-600 hover:underline">
            Ver detalles →
          </a>
        </div>
      `)

      const marker = new mapboxgl.Marker({ element: el })
        .setLngLat([event.longitude, event.latitude])
        .setPopup(popup)
        .addTo(map.current!)

      markersRef.current.push(marker)
    })
  }, [events])

  return <div ref={mapContainer} className="h-full w-full" />
}
