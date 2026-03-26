'use client'

import { useDrag } from '@use-gesture/react'
import { useGalleryStore } from './useGalleryStore'

/**
 * Returns a bind() function from use-gesture to attach to the modal container.
 * Swipe right → prev, swipe left → next.
 */
export function useSwipeNav(orderedIds: string[]) {
  const { goToNext, goToPrev } = useGalleryStore()

  const bind = useDrag(
    ({ swipe: [swipeX] }) => {
      if (swipeX === -1) goToNext(orderedIds)
      if (swipeX === 1) goToPrev(orderedIds)
    },
    {
      axis: 'x',
      swipe: { distance: 50, velocity: 0.3 },
      filterTaps: true,
    },
  )

  return bind
}
