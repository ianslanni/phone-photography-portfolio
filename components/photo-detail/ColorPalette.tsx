import type { Photo } from '@/types/photo'

export function ColorPalette({ photo }: { photo: Photo }) {
  return (
    <div className="space-y-3">
      {/* Dominant color */}
      <div>
        <p className="mb-1.5 text-xs font-medium uppercase tracking-widest text-[var(--color-text-muted)]">
          Dominant
        </p>
        <div
          className="h-10 w-full rounded-lg"
          style={{ backgroundColor: photo.dominantColor }}
          title={photo.dominantColor}
        />
        <p className="mt-1 text-center font-mono text-xs text-[var(--color-text-muted)]">
          {photo.dominantColor}
        </p>
      </div>

      {/* Palette */}
      <div>
        <p className="mb-1.5 text-xs font-medium uppercase tracking-widest text-[var(--color-text-muted)]">
          Palette
        </p>
        <div className="flex gap-2">
          {photo.palette.map((hex) => (
            <div key={hex} className="flex-1 space-y-1">
              <div
                className="h-10 w-full rounded-lg"
                style={{ backgroundColor: hex }}
                title={hex}
              />
              <p className="text-center font-mono text-[10px] text-[var(--color-text-muted)]">
                {hex}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
