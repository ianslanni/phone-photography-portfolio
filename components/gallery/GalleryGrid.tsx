'use client'

import { useState, useEffect } from 'react'
import type { Photo } from '@/types/photo'
import { BentoCell } from './BentoCell'
import { PhotoCard } from './PhotoCard'
import { ThemeToggle } from '@/components/ui/ThemeToggle'
import { PhotoModal } from '@/components/modal/PhotoModal'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { useGalleryStore } from '@/hooks/useGalleryStore'

interface CityTab {
  value: string
  label: string
  match: string | null
}

function slugifyLocation(value: string): string {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

function getCityTabs(photos: Photo[]): CityTab[] {
  const uniqueLocations = Array.from(
    new Set(
      photos
        .map((photo) => photo.location?.name?.trim())
        .filter((value): value is string => Boolean(value)),
    ),
  ).sort((a, b) => a.localeCompare(b))

  return [
    { value: 'all', label: 'All', match: null },
    ...uniqueLocations.map((location) => ({
      value: slugifyLocation(location),
      label: location,
      match: location.toLowerCase(),
    })),
  ]
}

function filterByCity(photos: Photo[], tab: CityTab): Photo[] {
  if (!tab.match) return photos
  const needle = tab.match.toLowerCase()
  return photos.filter((p) =>
    p.location.name.toLowerCase().includes(needle)
  )
}

interface GalleryGridProps {
  photos: Photo[]
  initialPhotoId?: string
}

export function GalleryGrid({ photos, initialPhotoId }: GalleryGridProps) {
  const [activeCity, setActiveCity] = useState('all')
  const openModal = useGalleryStore((s) => s.openModal)
  const activePhotoId = useGalleryStore((s) => s.activePhotoId)

  const cityTabs = getCityTabs(photos)
  const activeCityExists = cityTabs.some((tab) => tab.value === activeCity)
  const currentTabValue = activeCityExists ? activeCity : 'all'

  const activeTab = cityTabs.find((t) => t.value === currentTabValue) ?? cityTabs[0]
  const visiblePhotos = filterByCity(photos, activeTab)
  const orderedIds = visiblePhotos.map((p) => p.id)
  const activePhoto = visiblePhotos.find((p) => p.id === activePhotoId)

  // Open modal on mount for deep-link routes (e.g. /photo/[slug])
  useEffect(() => {
    if (initialPhotoId && !activePhotoId) {
      openModal(initialPhotoId)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- intentional mount-only: deep-link open should only fire once
  }, [])

  return (
    <>
      {/* Header controls */}
      <div className="mb-6 flex items-center justify-end gap-4">
        <ThemeToggle />
      </div>

      {/* City tabs */}
      <Tabs value={currentTabValue} onValueChange={setActiveCity} className="mb-8">
        <TabsList variant="line" className="mb-6">
          {cityTabs.map((tab) => (
            <TabsTrigger key={tab.value} value={tab.value}>
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>

        {cityTabs.map((tab) => (
          <TabsContent key={tab.value} value={tab.value}>
            {visiblePhotos.length === 0 ? (
              <p className="py-16 text-center text-sm text-[var(--color-text-muted)]">
                No photos yet for {tab.label}.
              </p>
            ) : (
              <div className="bento-grid">
                {visiblePhotos.map((photo, i) => (
                  <BentoCell key={photo.id} gridSpan={photo.gridSpan}>
                    <PhotoCard photo={photo} priority={i < 3} />
                  </BentoCell>
                ))}
              </div>
            )}
          </TabsContent>
        ))}
      </Tabs>

      {/* Modal — rendered only when an active photo is resolved */}
      {activePhoto && (
        <PhotoModal
          photo={activePhoto}
          orderedIds={orderedIds}
        />
      )}
    </>
  )
}
