import type { GridSpan } from '@/types/photo'

const colSpanClass: Record<1 | 2 | 3, string> = {
  1: 'col-span-1',
  2: 'col-span-2',
  3: 'col-span-3',
}

const rowSpanClass: Record<1 | 2, string> = {
  1: 'row-span-1',
  2: 'row-span-2',
}

interface BentoCellProps {
  gridSpan: GridSpan
  children: React.ReactNode
}

export function BentoCell({ gridSpan, children }: BentoCellProps) {
  return (
    <div className={`${colSpanClass[gridSpan.colSpan]} ${rowSpanClass[gridSpan.rowSpan]} relative`}>
      {children}
    </div>
  )
}
