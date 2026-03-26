'use client'

import { useEffect, useRef, useState } from 'react'
import { useGalleryStore } from '@/hooks/useGalleryStore'
import type { Photo } from '@/types/photo'

export function AudioPlayer({ photo }: { photo: Photo }) {
  const audioRef = useRef<HTMLAudioElement>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [progress, setProgress] = useState(0)
  const [duration, setDuration] = useState(0)

  const activeAudioId = useGalleryStore((s) => s.activeAudioId)
  const setActiveAudio = useGalleryStore((s) => s.setActiveAudio)

  // Pause if another photo's audio becomes active
  useEffect(() => {
    if (activeAudioId !== photo.id && isPlaying) {
      audioRef.current?.pause()
      setIsPlaying(false)
    }
  }, [activeAudioId, photo.id, isPlaying])

  if (!photo.audio) return null

  function togglePlay() {
    const el = audioRef.current
    if (!el) return
    if (isPlaying) {
      el.pause()
      setIsPlaying(false)
    } else {
      setActiveAudio(photo.id)
      el.play().catch(() => setIsPlaying(false))
      setIsPlaying(true)
    }
  }

  function handleTimeUpdate() {
    const el = audioRef.current
    if (!el || !el.duration) return
    setProgress(el.currentTime / el.duration)
  }

  function handleSeek(e: React.ChangeEvent<HTMLInputElement>) {
    const el = audioRef.current
    if (!el || !el.duration) return
    el.currentTime = (Number(e.target.value) / 100) * el.duration
  }

  function formatTime(s: number) {
    const m = Math.floor(s / 60)
    const sec = Math.floor(s % 60)
    return `${m}:${sec.toString().padStart(2, '0')}`
  }

  return (
    <div className="space-y-2">
      <audio
        ref={audioRef}
        src={photo.audio}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={() => setDuration(audioRef.current?.duration ?? 0)}
        onEnded={() => { setIsPlaying(false); setProgress(0) }}
      />

      <div className="flex items-center gap-3">
        {/* Play / Pause */}
        <button
          onClick={togglePlay}
          className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-[var(--color-text)] text-[var(--color-surface)] transition-opacity hover:opacity-80"
          aria-label={isPlaying ? 'Pause audio' : 'Play audio'}
        >
          {isPlaying ? (
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
              <rect x="6" y="4" width="4" height="16" />
              <rect x="14" y="4" width="4" height="16" />
            </svg>
          ) : (
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
              <polygon points="5,3 19,12 5,21" />
            </svg>
          )}
        </button>

        {/* Seek bar */}
        <div className="flex flex-1 flex-col gap-1">
          <input
            type="range"
            min={0}
            max={100}
            value={Math.round(progress * 100)}
            onChange={handleSeek}
            aria-label="Audio progress"
            className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-[var(--color-border)] accent-[var(--color-text)]"
          />
          {duration > 0 && (
            <div className="flex justify-between font-mono text-[10px] text-[var(--color-text-muted)]">
              <span>{formatTime((audioRef.current?.currentTime) ?? 0)}</span>
              <span>{formatTime(duration)}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
