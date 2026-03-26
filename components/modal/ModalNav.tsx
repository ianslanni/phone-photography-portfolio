'use client'

import { useGalleryStore } from '@/hooks/useGalleryStore'
import { useKeyboardNav } from '@/hooks/useKeyboardNav'
import { useSwipeNav } from '@/hooks/useSwipeNav'

interface ModalNavProps {
  orderedIds: string[]
}

function ChevronLeft() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="15 18 9 12 15 6" />
    </svg>
  )
}

function ChevronRight() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="9 18 15 12 9 6" />
    </svg>
  )
}

export function ModalNav({ orderedIds }: ModalNavProps) {
  const goToNext = useGalleryStore((s) => s.goToNext)
  const goToPrev = useGalleryStore((s) => s.goToPrev)
  const activePhotoId = useGalleryStore((s) => s.activePhotoId)

  useKeyboardNav(orderedIds)

  // bind is spread onto the swipe-capture element
  const bind = useSwipeNav(orderedIds)
  const currentIndex = orderedIds.indexOf(activePhotoId ?? '')
  const hasPrev = orderedIds.length > 1
  const hasNext = orderedIds.length > 1

  return (
    <>
      {/* Invisible swipe area — covers the image */}
      <div
        {...bind()}
        className="absolute inset-0 z-10 md:right-[min(40%,420px)]"
        aria-hidden
      />

      {/* Prev button */}
      {hasPrev && (
        <button
          onClick={() => goToPrev(orderedIds)}
          className="absolute left-3 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur-sm transition-colors hover:bg-black/60 md:left-4"
          aria-label="Previous photo"
        >
          <ChevronLeft />
        </button>
      )}

      {/* Next button */}
      {hasNext && (
        <button
          onClick={() => goToNext(orderedIds)}
          className="absolute right-3 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur-sm transition-colors hover:bg-black/60 md:right-[calc(min(40%,420px)+12px)]"
          aria-label="Next photo"
        >
          <ChevronRight />
        </button>
      )}

      {/* Counter */}
      {orderedIds.length > 1 && (
        <div className="absolute bottom-3 left-1/2 z-20 -translate-x-1/2 rounded-full bg-black/40 px-3 py-1 font-mono text-xs text-white backdrop-blur-sm md:bottom-4">
          {currentIndex + 1} / {orderedIds.length}
        </div>
      )}
    </>
  )
}
