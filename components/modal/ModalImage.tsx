'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import type { Photo } from '@/types/photo'

const SPRING = { type: 'spring', stiffness: 300, damping: 30, mass: 0.8 } as const

interface ModalImageProps {
  photo: Photo
}

export function ModalImage({ photo }: ModalImageProps) {
  const reduced = useReducedMotion()
  const [loaded, setLoaded] = useState(false)

  return (
    <motion.div
      layoutId={`photo-image-${photo.id}`}
      className="relative w-full overflow-hidden md:h-full md:w-auto md:flex-1"
      transition={reduced ? { duration: 0 } : SPRING}
      style={{ minHeight: '40vh', opacity: 1 }}
    >
      {/* Blur placeholder shown until full image loads */}
      {!loaded && (
        <div
          aria-hidden
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: `url(${photo.blurDataURL})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            filter: 'blur(12px)',
            transform: 'scale(1.05)',
          }}
        />
      )}
      <picture className="block h-full w-full">
        <source type="image/avif" srcSet={photo.avifSrc} />
        <source type="image/webp" srcSet={photo.src} />
        <img
          src={photo.src}
          alt={photo.title}
          onLoad={() => setLoaded(true)}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            display: 'block',
            opacity: loaded ? 1 : 0,
            transition: reduced ? 'none' : 'opacity 0.3s ease',
          }}
        />
      </picture>
    </motion.div>
  )
}
