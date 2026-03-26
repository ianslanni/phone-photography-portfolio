'use client'

import { useEffect } from 'react'

/**
 * Locks body scroll when `active` is true.
 * Uses an html class approach that works on iOS Safari.
 */
export function useScrollLock(active: boolean) {
  useEffect(() => {
    if (!active) {
      document.documentElement.classList.remove('scroll-locked')
      return
    }

    const scrollY = window.scrollY
    document.documentElement.classList.add('scroll-locked')
    document.documentElement.style.top = `-${scrollY}px`

    return () => {
      document.documentElement.classList.remove('scroll-locked')
      document.documentElement.style.top = ''
    }
  }, [active])
}
