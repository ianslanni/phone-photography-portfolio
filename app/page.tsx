import photosData from '@/data/photos.json'
import type { Photo } from '@/types/photo'
import { GalleryGrid } from '@/components/gallery/GalleryGrid'

// Server Component — reads photos.json at build time.
// Data is embedded in the initial HTML; no client-side fetch.
const photos = photosData as Photo[]

export default function GalleryPage() {
  return (
    <main className="min-h-screen px-3 py-6 sm:px-4 sm:py-8 md:px-6 md:py-10 mx-auto w-full" style={{ maxWidth: 'var(--max-w-gallery)' }}>
      <header className="mb-8 md:mb-12 flex items-end justify-between">
        <div className="max-w-[620px]">
          <p
            className="text-xs font-medium tracking-widest uppercase"
            style={{ color: 'var(--color-text-muted)' }}
          >
            IAN SILVA LANNI
          </p>
          <h1
            className="mt-1 text-3xl font-semibold leading-tight md:text-4xl"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            iPhone 12 Mini Photography
          </h1>
          <p
            className="mt-2 text-sm leading-relaxed"
            style={{ color: 'var(--color-text-muted)' }}
          >
            A curated selection of photos taken using my phone. Hope you enjoy and feel the energy. More places coming soon...
          </p>
        </div>
      </header>

      <GalleryGrid photos={photos} />

      <footer className="mt-16 mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs" style={{ color: 'var(--color-text-muted)' }}>
        <span>© {new Date().getFullYear()} Ian Silva Lanni · Based in Florianópolis, Brazil</span>
        <a
          href="mailto:ianslanni@gmail.com"
          className="flex items-center gap-1.5 hover:opacity-70 transition-opacity"
          style={{ color: 'var(--color-text-muted)' }}
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect width="20" height="16" x="2" y="4" rx="2" />
            <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
          </svg>
          Get in touch
        </a>
      </footer>
    </main>
  )
}
