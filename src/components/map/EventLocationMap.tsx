'use client'

import { useEffect, useRef } from 'react'
import mapboxgl from 'mapbox-gl'
import 'mapbox-gl/dist/mapbox-gl.css'
import { escapeHtml } from '@/lib/utils'

mapboxgl.accessToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN!

interface EventLocationMapProps {
  lat: number
  lng: number
  locationName: string
}

export function EventLocationMap({ lat, lng, locationName }: EventLocationMapProps) {
  const mapContainer = useRef<HTMLDivElement>(null)
  const map = useRef<mapboxgl.Map | null>(null)

  useEffect(() => {
    if (!mapContainer.current || map.current) return

    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/mapbox/dark-v11',
      center: [lng, lat],
      zoom: 14,
    })

    map.current.addControl(new mapboxgl.NavigationControl({ showCompass: false }), 'top-right')

    new mapboxgl.Marker({ color: '#22c55e' })
      .setLngLat([lng, lat])
      .setPopup(
        new mapboxgl.Popup({ offset: 25 }).setHTML(
          `<p class="px-3 py-2 text-sm font-medium">${escapeHtml(locationName)}</p>`
        )
      )
      .addTo(map.current)

    return () => {
      map.current?.remove()
      map.current = null
    }
  }, [lat, lng, locationName])

  return (
    <div ref={mapContainer} className="h-52 w-full overflow-hidden rounded-xl" />
  )
}
