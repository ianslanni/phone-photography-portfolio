'use client'

import Image from 'next/image'
import { motion } from 'framer-motion'
import { useGalleryStore } from '@/hooks/useGalleryStore'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import type { Photo } from '@/types/photo'

const SPRING = { type: 'spring', stiffness: 300, damping: 30, mass: 0.8 } as const

interface PhotoCardProps {
  photo: Photo
  priority?: boolean
}

export function PhotoCard({ photo, priority = false }: PhotoCardProps) {
  const openModal = useGalleryStore((s) => s.openModal)
  const reduced = useReducedMotion()

  return (
    <button
      className="group absolute inset-0 cursor-pointer overflow-hidden rounded-[var(--radius-card)] bg-[var(--color-surface-muted)] focus-visible:outline-2 focus-visible:outline-[var(--color-accent)]"
      onClick={() => openModal(photo.id)}
      aria-label={`Open photo: ${photo.title}`}
    >
      {/* Scale on hover */}
      <motion.div
        className="absolute inset-0"
        whileHover={reduced ? {} : { scale: 1.015 }}
        transition={SPRING}
      >
        {/* Shared layout image wrapper — layoutId matches ModalImage */}
        <motion.div
          layoutId={`photo-image-${photo.id}`}
          className="absolute inset-0"
          transition={reduced ? { duration: 0 } : SPRING}
        >
          <Image
            src={photo.thumbnailSrc}
            alt={photo.title}
            fill
            sizes={
              photo.gridSpan.colSpan >= 2
                ? '(max-width: 480px) 100vw, (max-width: 768px) 100vw, 66vw'
                : '(max-width: 480px) 100vw, (max-width: 768px) 50vw, 33vw'
            }
            placeholder="blur"
            blurDataURL={photo.blurDataURL}
            priority={priority}
            className="object-cover"
          />
        </motion.div>

        {/* Hover overlay */}
        <div
          className="absolute inset-0 flex items-end p-3 opacity-0 transition-opacity duration-200 group-hover:opacity-100"
          style={{
            background: 'linear-gradient(to top, rgba(0,0,0,0.65) 0%, transparent 55%)',
          }}
          aria-hidden
        >
          <span className="font-sans text-sm font-medium leading-tight text-white">
            {photo.title}
          </span>
        </div>
      </motion.div>
    </button>
  )
}
