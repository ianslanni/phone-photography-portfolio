'use client'

import { MAPBOX_TOKEN, MAPBOX_DARK_STYLE } from '@/lib/mapStyles'
import type { Photo } from '@/types/photo'
import Map, { Marker } from 'react-map-gl/mapbox'
import 'mapbox-gl/dist/mapbox-gl.css'

interface MapCardProps {
  photo: Photo
}

function NoToken() {
  return (
    <div
      className="flex h-full w-full items-center justify-center rounded-lg text-xs text-[var(--color-text-muted)]"
      style={{ background: 'var(--color-surface-muted)' }}
    >
      Set <code className="mx-1 font-mono">NEXT_PUBLIC_MAPBOX_TOKEN</code> to enable the map.
    </div>
  )
}

export function MapCard({ photo }: MapCardProps) {
  if (!MAPBOX_TOKEN) return <NoToken />
  if (!photo.location?.lat || !photo.location?.lng) return null

  return (
    <div className="overflow-hidden rounded-lg" style={{ height: 220 }}>
      <Map
        initialViewState={{
          longitude: photo.location.lng,
          latitude: photo.location.lat,
          zoom: 13,
        }}
        style={{ width: '100%', height: '100%' }}
        mapStyle={MAPBOX_DARK_STYLE}
        mapboxAccessToken={MAPBOX_TOKEN}
        interactive={false}
        attributionControl={false}
      >
        <Marker longitude={photo.location.lng} latitude={photo.location.lat}>
          <div
            className="h-3 w-3 rounded-full border-2 border-white"
            style={{ backgroundColor: photo.dominantColor }}
          />
        </Marker>
      </Map>
      {photo.location.name && (
        <p className="mt-1.5 text-xs text-[var(--color-text-muted)]">{photo.location.name}</p>
      )}
    </div>
  )
}
