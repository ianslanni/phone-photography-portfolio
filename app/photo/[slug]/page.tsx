import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import photosData from '@/data/photos.json'
import type { Photo } from '@/types/photo'
import { GalleryGrid } from '@/components/gallery/GalleryGrid'

const photos = photosData as Photo[]

type Props = {
  params: Promise<{ slug: string }>
}

export async function generateStaticParams() {
  return photos.map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const photo = photos.find((p) => p.slug === slug)
  if (!photo) return {}

  return {
    title: photo.title,
    description: photo.description,
    openGraph: {
      title: photo.title,
      description: photo.description,
      images: [
        {
          url: photo.ogSrc,
          width: 1200,
          height: 630,
          alt: photo.title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: photo.title,
      description: photo.description,
      images: [photo.ogSrc],
    },
  }
}

export default async function PhotoPage({ params }: Props) {
  const { slug } = await params
  const photo = photos.find((p) => p.slug === slug)
  if (!photo) notFound()

  return (
    <main className="min-h-screen px-3 py-6 sm:px-4 sm:py-8 md:px-6 md:py-10">
      <header className="mb-8 md:mb-12 flex items-end justify-between">
        <div>
          <p
            className="text-xs font-medium tracking-widest uppercase"
            style={{ color: 'var(--color-text-muted)' }}
          >
            Ian Silva lanni
          </p>
          <h1
            className="mt-1 text-3xl font-semibold leading-tight md:text-4xl"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            iPhone 12 Mini Photography
          </h1>
        </div>
      </header>

      {/* GalleryGrid receives the photo's id so PhotoModal opens on mount */}
      <GalleryGrid photos={photos} initialPhotoId={photo.id} />
    </main>
  )
}
