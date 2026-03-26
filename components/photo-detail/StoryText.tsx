import type { Photo } from '@/types/photo'

export function StoryText({ photo }: { photo: Photo }) {
  return (
    <div className="space-y-3">
      <h2
        id="modal-title"
        className="font-display text-2xl font-semibold leading-tight"
        style={{ fontFamily: 'var(--font-display)' }}
      >
        {photo.title}
      </h2>

      {photo.date && (
        <p className="text-xs font-medium tracking-widest uppercase text-[var(--color-text-muted)]">
          {new Date(photo.date).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          })}
          {photo.location?.name && ` · ${photo.location.name}`}
        </p>
      )}

      <p className="text-sm leading-relaxed text-[var(--color-text-muted)]">{photo.description}</p>

      {photo.tags && photo.tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5 pt-1">
          {photo.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-[var(--radius-badge)] border border-[var(--color-border)] px-2 py-0.5 text-xs text-[var(--color-text-muted)]"
            >
              {tag}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}
