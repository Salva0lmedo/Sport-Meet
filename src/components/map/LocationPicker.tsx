'use client'

import { useEffect, useRef, useState } from 'react'
import mapboxgl from 'mapbox-gl'
import 'mapbox-gl/dist/mapbox-gl.css'

mapboxgl.accessToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN!

interface LocationPickerProps {
  onSelect: (location: { lat: number; lng: number; name: string }) => void
}

export function LocationPicker({ onSelect }: LocationPickerProps) {
  const mapContainer = useRef<HTMLDivElement>(null)
  const map = useRef<mapboxgl.Map | null>(null)
  const marker = useRef<mapboxgl.Marker | null>(null)
  const onSelectRef = useRef(onSelect)
  const [selected, setSelected] = useState<string | null>(null)

  // Keep ref in sync without re-running the map effect
  useEffect(() => {
    onSelectRef.current = onSelect
  })

  useEffect(() => {
    if (!mapContainer.current || map.current) return

    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/mapbox/streets-v12',
      center: [-3.7038, 40.4168],
      zoom: 11,
    })

    map.current.on('click', async (e) => {
      const { lng, lat } = e.lngLat

      if (marker.current) marker.current.remove()
      marker.current = new mapboxgl.Marker({ color: '#22c55e' })
        .setLngLat([lng, lat])
        .addTo(map.current!)

      try {
        const res = await fetch(
          `https://api.mapbox.com/geocoding/v5/mapbox.places/${lng},${lat}.json?access_token=${process.env.NEXT_PUBLIC_MAPBOX_TOKEN}&language=es`
        )
        const data = await res.json()
        const name = data.features?.[0]?.place_name ?? `${lat.toFixed(4)}, ${lng.toFixed(4)}`
        setSelected(name)
        onSelectRef.current({ lat, lng, name })
      } catch {
        const name = `${lat.toFixed(4)}, ${lng.toFixed(4)}`
        setSelected(name)
        onSelectRef.current({ lat, lng, name })
      }
    })

    navigator.geolocation?.getCurrentPosition((pos) => {
      map.current?.flyTo({
        center: [pos.coords.longitude, pos.coords.latitude],
        zoom: 13,
      })
    })

    return () => {
      map.current?.remove()
      map.current = null
    }
  }, [])

  return (
    <div className="space-y-2">
      <div ref={mapContainer} className="h-64 w-full overflow-hidden rounded-xl border" />
      <p className="text-xs text-muted-foreground">
        {selected ? `📍 ${selected}` : 'Haz clic en el mapa para seleccionar ubicación'}
      </p>
    </div>
  )
}
