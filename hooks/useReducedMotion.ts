'use client'

import { useReducedMotion as useFramerReducedMotion } from 'framer-motion'

/**
 * Returns true if the user has requested reduced motion.
 * Delegates to Framer Motion's built-in hook for SSR compatibility.
 */
export function useReducedMotion(): boolean {
  return useFramerReducedMotion() ?? false
}
