'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { FocusTrap } from 'focus-trap-react'
import { useGalleryStore } from '@/hooks/useGalleryStore'
import { useScrollLock } from '@/hooks/useScrollLock'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import type { Photo } from '@/types/photo'
import { ModalImage } from './ModalImage'
import { ModalContent } from './ModalContent'
import { ModalNav } from './ModalNav'

interface PhotoModalProps {
  photo: Photo
  orderedIds: string[]
}

export function PhotoModal({ photo, orderedIds }: PhotoModalProps) {
  const closeModal = useGalleryStore((s) => s.closeModal)
  const reduced = useReducedMotion()

  useScrollLock(true)

  const backdropVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1 },
  }

  const panelVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: 20 },
  }

  const transition = reduced
    ? { duration: 0 }
    : { type: 'spring' as const, stiffness: 300, damping: 30, mass: 0.8 }

  return (
    <AnimatePresence>
      <motion.div
        key="backdrop"
        className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm"
        variants={backdropVariants}
        initial={reduced ? false : "hidden"}
        animate="visible"
        exit="hidden"
        transition={reduced ? { duration: 0 } : { duration: 0.2 }}
        onClick={closeModal}
        aria-hidden
      />
      <motion.div
        key="panel"
        className="fixed inset-0 z-50 flex items-center justify-center p-0 md:p-6"
        variants={panelVariants}
        initial={reduced ? false : "hidden"}
        animate="visible"
        exit="exit"
        transition={transition}
      >
        <FocusTrap
          focusTrapOptions={{
            allowOutsideClick: true,
            initialFocus: false,
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={photo.title}
            className="relative flex h-full w-full flex-col overflow-hidden bg-[var(--color-surface)] shadow-2xl md:h-[90vh] md:max-h-[800px] md:max-w-5xl md:flex-row md:rounded-xl"
          >
            {/* Left: image (shared layout animation) */}
            <ModalImage photo={photo} />

            {/* Right: content + tabs */}
            <ModalContent photo={photo} onClose={closeModal} />

            {/* Navigation overlay */}
            <ModalNav orderedIds={orderedIds} />
          </div>
        </FocusTrap>
      </motion.div>
    </AnimatePresence>
  )
}
