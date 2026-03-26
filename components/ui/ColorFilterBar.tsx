'use client'

import { useGalleryStore } from '@/hooks/useGalleryStore'
import { isLight } from '@/lib/colorUtils'

interface ColorFilterBarProps {
  colors: string[]
}

export function ColorFilterBar({ colors }: ColorFilterBarProps) {
  const activeFilterColor = useGalleryStore((s) => s.activeFilterColor)
  const setColorFilter = useGalleryStore((s) => s.setColorFilter)

  if (colors.length === 0) return null

  return (
    <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by color">
      {/* Clear filter */}
      {activeFilterColor && (
        <button
          onClick={() => setColorFilter(null)}
          className="rounded-[var(--radius-badge)] border border-[var(--color-border)] px-2 py-0.5 text-xs text-[var(--color-text-muted)] transition-colors hover:border-[var(--color-text-muted)]"
          aria-label="Clear color filter"
        >
          ✕ All
        </button>
      )}

      {/* Color swatches */}
      {colors.map((color) => {
        const isActive = activeFilterColor === color
        return (
          <button
            key={color}
            onClick={() => setColorFilter(isActive ? null : color)}
            className="h-5 w-5 rounded-full transition-transform hover:scale-110"
            style={{
              backgroundColor: color,
              outline: isActive ? `2px solid ${isLight(color) ? '#1a1917' : '#f5f4f0'}` : undefined,
              outlineOffset: isActive ? '2px' : undefined,
              boxShadow: isActive ? `0 0 0 1px ${color}` : undefined,
            }}
            aria-label={`Filter by color ${color}`}
            aria-pressed={isActive}
            title={color}
          />
        )
      })}
    </div>
  )
}
