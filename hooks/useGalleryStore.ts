'use client'

import { create } from 'zustand'

interface GalleryStore {
  // ── Modal ──────────────────────────────────────────────────────────────
  activePhotoId: string | null
  navigationDirection: 1 | -1
  openModal: (id: string) => void
  closeModal: () => void

  // ── Within-modal navigation ────────────────────────────────────────────
  goToNext: (orderedIds: string[]) => void
  goToPrev: (orderedIds: string[]) => void

  // ── Scroll restoration ─────────────────────────────────────────────────
  savedScrollY: number

  // ── Color filter ───────────────────────────────────────────────────────
  activeFilterColor: string | null
  setColorFilter: (color: string | null) => void

  // ── Audio ──────────────────────────────────────────────────────────────
  activeAudioId: string | null
  setActiveAudio: (id: string | null) => void
}

export const useGalleryStore = create<GalleryStore>((set, get) => ({
  // Modal
  activePhotoId: null,
  navigationDirection: 1,

  openModal: (id) => {
    set({
      activePhotoId: id,
      savedScrollY: typeof window !== 'undefined' ? window.scrollY : 0,
    })
  },

  closeModal: () => {
    const saved = get().savedScrollY
    // Stop any playing audio
    set({ activePhotoId: null, activeAudioId: null })
    // Restore scroll after state update (next microtask)
    if (typeof window !== 'undefined') {
      requestAnimationFrame(() => {
        window.scrollTo({ top: saved, behavior: 'auto' })
      })
    }
  },

  goToNext: (orderedIds) => {
    const current = get().activePhotoId
    if (!current) return
    const idx = orderedIds.indexOf(current)
    if (idx === -1) return
    const next = orderedIds[(idx + 1) % orderedIds.length]
    set({ activePhotoId: next, navigationDirection: 1 })
  },

  goToPrev: (orderedIds) => {
    const current = get().activePhotoId
    if (!current) return
    const idx = orderedIds.indexOf(current)
    if (idx === -1) return
    const prev = orderedIds[(idx - 1 + orderedIds.length) % orderedIds.length]
    set({ activePhotoId: prev, navigationDirection: -1 })
  },

  // Scroll restoration
  savedScrollY: 0,

  // Color filter
  activeFilterColor: null,
  setColorFilter: (color) => set({ activeFilterColor: color }),

  // Audio
  activeAudioId: null,
  setActiveAudio: (id) => set({ activeAudioId: id }),
}))
