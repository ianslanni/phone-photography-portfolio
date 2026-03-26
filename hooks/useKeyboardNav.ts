'use client'

import { useEffect } from 'react'
import { useGalleryStore } from './useGalleryStore'

export function useKeyboardNav(orderedIds: string[]) {
  const { activePhotoId, closeModal, goToNext, goToPrev } = useGalleryStore()

  useEffect(() => {
    if (!activePhotoId) return

    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeModal()
      if (e.key === 'ArrowRight') goToNext(orderedIds)
      if (e.key === 'ArrowLeft') goToPrev(orderedIds)
    }

    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [activePhotoId, orderedIds, closeModal, goToNext, goToPrev])
}
