'use client'

import { useState } from 'react'
import dynamic from 'next/dynamic'
import type { Photo } from '@/types/photo'
import { StoryText } from '@/components/photo-detail/StoryText'
import { EXIFData } from '@/components/photo-detail/EXIFData'
import { ColorPalette } from '@/components/photo-detail/ColorPalette'
import { AudioPlayer } from '@/components/photo-detail/AudioPlayer'

// MapCard is heavy (Mapbox GL) — load only when the Map tab is active
const MapCard = dynamic(
  () => import('@/components/photo-detail/MapCard').then((m) => m.MapCard),
  { ssr: false, loading: () => <div className="h-[220px] animate-pulse rounded-lg bg-[var(--color-surface-muted)]" /> },
)

const TABS = ['Story', 'EXIF', 'Colors', 'Map'] as const
type Tab = (typeof TABS)[number]

interface ModalContentProps {
  photo: Photo
  onClose: () => void
}

export function ModalContent({ photo, onClose }: ModalContentProps) {
  const [activeTab, setActiveTab] = useState<Tab>('Story')

  return (
    <div
      className="flex flex-col overflow-hidden border-t border-[var(--color-border)] bg-[var(--color-surface)] md:w-[min(40%,420px)] md:border-l md:border-t-0"
      style={{ maxHeight: '100%' }}
    >
      {/* Close button */}
      <div className="flex items-center justify-between border-b border-[var(--color-border)] px-4 py-3">
        <div role="tablist" aria-label="Photo details" className="flex gap-0">
          {TABS.map((tab) => (
            <button
              key={tab}
              role="tab"
              id={`tab-${tab}`}
              aria-selected={activeTab === tab}
              aria-controls="tab-panel"
              onClick={() => setActiveTab(tab)}
              className={`rounded-[var(--radius-badge)] px-3 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-text)] ${
                activeTab === tab
                  ? 'bg-[var(--color-text)] text-[var(--color-surface)]'
                  : 'text-[var(--color-text-muted)] hover:text-[var(--color-text)]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
        <button
          onClick={onClose}
          className="flex h-7 w-7 items-center justify-center rounded-full text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-surface-muted)] hover:text-[var(--color-text)]"
          aria-label="Close photo"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>

      {/* Scrollable content */}
      <div
        id="tab-panel"
        role="tabpanel"
        aria-labelledby={`tab-${activeTab}`}
        className="flex-1 overflow-y-auto p-4"
      >
        {activeTab === 'Story' && <StoryText photo={photo} />}
        {activeTab === 'EXIF' && <EXIFData photo={photo} />}
        {activeTab === 'Colors' && <ColorPalette photo={photo} />}
        {activeTab === 'Map' && <MapCard photo={photo} />}
      </div>

      {/* Audio player — pinned to bottom if audio exists */}
      {photo.audio && (
        <div className="border-t border-[var(--color-border)] px-4 py-3">
          <AudioPlayer photo={photo} />
        </div>
      )}
    </div>
  )
}
