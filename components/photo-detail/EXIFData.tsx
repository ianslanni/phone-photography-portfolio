import type { Photo } from '@/types/photo'

function Row({ label, value }: { label: string; value: string | number | null | undefined }) {
  if (value === null || value === undefined) return null
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-[var(--color-border)] py-2 last:border-0">
      <span className="text-xs font-medium uppercase tracking-widest text-[var(--color-text-muted)]">
        {label}
      </span>
      <span className="text-right text-sm text-[var(--color-text)]">{value}</span>
    </div>
  )
}

export function EXIFData({ photo }: { photo: Photo }) {
  const { exif } = photo
  return (
    <div>
      <Row label="Camera" value={exif.cameraModel} />
      <Row label="ISO" value={exif.iso} />
      <Row
        label="Aperture"
        value={exif.aperture !== null ? `ƒ/${exif.aperture}` : null}
      />
      <Row label="Shutter" value={exif.shutterSpeed} />
      <Row
        label="Focal Length"
        value={exif.focalLength !== null ? `${exif.focalLength}mm` : null}
      />
      {exif.exposureCompensation !== null && exif.exposureCompensation !== 0 && (
        <Row
          label="Exp. Comp."
          value={`${exif.exposureCompensation > 0 ? '+' : ''}${exif.exposureCompensation} EV`}
        />
      )}
      <Row
        label="Dimensions"
        value={`${photo.width} × ${photo.height}`}
      />
    </div>
  )
}
