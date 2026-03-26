interface SkeletonCardProps {
  aspectRatio?: number
}

export function SkeletonCard({ aspectRatio = 0.75 }: SkeletonCardProps) {
  return (
    <div
      className="w-full animate-pulse rounded-[var(--radius-card)] bg-[var(--color-surface-muted)]"
      style={{ aspectRatio }}
      aria-hidden
    />
  )
}
