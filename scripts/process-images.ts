/**
 * Build-time image processing pipeline.
 * Run via: npx tsx scripts/process-images.ts
 *
 * Per HEIC source file:
 *  1. Reads manual metadata from source-images/manifest.json
 *  2. Extracts EXIF (GPS, camera, ISO, aperture, shutter, focal length)
 *  3. Converts to WebP (full-res + thumbnail + OG crop)
 *  4. Converts to AVIF (full-res)
 *  5. Generates base64 blur placeholder (20px wide)
 *  6. Extracts dominant color (1×1 pixel)
 *  7. Extracts 5-color palette via node-vibrant
 *  8. Determines bento grid span from aspect ratio
 *  9. Writes everything into data/photos.json
 */

import sharp from 'sharp'
import * as exifr from 'exifr'
import { Vibrant } from 'node-vibrant/node'
import { readFileSync, writeFileSync, existsSync, mkdirSync, unlinkSync, renameSync } from 'fs'
import { join, basename } from 'path'
import { execSync } from 'child_process'
import { tmpdir } from 'os'

// ---------------------------------------------------------------------------
// Paths
// ---------------------------------------------------------------------------
const ROOT = join(__dirname, '..')
const SOURCE_DIR = join(ROOT, 'source-images')
const PUBLIC_IMAGES = join(ROOT, 'public', 'images')
const PUBLIC_THUMBS = join(ROOT, 'public', 'images', 'thumbs')
const PUBLIC_OG = join(ROOT, 'public', 'images', 'og')
const OUTPUT_JSON = join(ROOT, 'data', 'photos.json')
const MANIFEST_PATH = join(SOURCE_DIR, 'manifest.json')

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

function rgbToHex(r: number, g: number, b: number): string {
  return '#' + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')
}

function getTempTiffPath(id: string): string {
  return join(tmpdir(), `${id}_${process.pid}_tmp.tiff`)
}

function autoGridSpan(aspectRatio: number): { colSpan: 1 | 2 | 3; rowSpan: 1 | 2 } {
  if (aspectRatio >= 1.6) return { colSpan: 2, rowSpan: 1 } // very wide landscape
  if (aspectRatio >= 1.2) return { colSpan: 2, rowSpan: 1 } // landscape
  if (aspectRatio <= 0.65) return { colSpan: 1, rowSpan: 2 } // tall portrait
  return { colSpan: 1, rowSpan: 1 }                          // square / mild portrait
}

function formatShutterSpeed(exposureTime: number | undefined): string | null {
  if (!exposureTime) return null
  if (exposureTime >= 1) return `${exposureTime}s`
  const denom = Math.round(1 / exposureTime)
  return `1/${denom}`
}

// ---------------------------------------------------------------------------
// Ensure output dirs exist
// ---------------------------------------------------------------------------
for (const dir of [PUBLIC_IMAGES, PUBLIC_THUMBS, PUBLIC_OG, join(ROOT, 'data')]) {
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true })
}

// ---------------------------------------------------------------------------
// Load manifest
// ---------------------------------------------------------------------------
type ManifestEntry = {
  title: string
  description: string
  location: { name: string; lat: number; lng: number }
  tags?: string[]
  featured?: boolean
  audio?: string
  gridSpan?: { colSpan: 1 | 2 | 3; rowSpan: 1 | 2 }
}
const manifest: Record<string, ManifestEntry> = JSON.parse(readFileSync(MANIFEST_PATH, 'utf-8'))

// ---------------------------------------------------------------------------
// Process each HEIC file
// ---------------------------------------------------------------------------
const HEIC_FILES = Object.keys(manifest).sort()

async function processImage(filename: string) {
  const sourcePath = join(SOURCE_DIR, filename)
  if (!existsSync(sourcePath)) {
    console.warn(`⚠️  Source file not found: ${filename} — skipping`)
    return null
  }

  const entry = manifest[filename]
  const slug = slugify(entry.title)
  const id = basename(filename, '.heic').toLowerCase()

  console.log(`\n📷  Processing ${filename} → ${slug}`)

  // 0. Convert HEIC → TIFF via macOS sips (preserves full quality, EXIF intact)
  //    Sharp cannot decode HEIC without a specially compiled libvips on this system.
  const tiffPath = getTempTiffPath(id)
  try {
    execSync(`sips -s format tiff "${sourcePath}" --out "${tiffPath}"`, { stdio: 'pipe' })
    console.log(`  ✅ HEIC → TIFF (via sips)`)
  } catch (e) {
    throw new Error(`sips conversion failed for ${filename}: ${e}`)
  }

  // Use tiff for all sharp operations; clean up at end
  const workPath = tiffPath

  // 1. Get dimensions
  const meta = await sharp(workPath).metadata()
  const width = meta.width!
  const height = meta.height!
  const aspectRatio = parseFloat((width / height).toFixed(4))

  // 2. Extract EXIF
  let exifRaw: Record<string, unknown> = {}
  try {
    exifRaw = (await exifr.parse(sourcePath, {
      pick: [
        'Make', 'Model', 'ISO', 'FNumber', 'ExposureTime',
        'FocalLengthIn35mmFormat', 'ExposureCompensation',
        'GPSLatitude', 'GPSLongitude',
        'DateTimeOriginal',
      ],
    })) ?? {}
  } catch {
    console.warn(`  ⚠️  EXIF extraction failed for ${filename}`)
  }

  const cameraModel = [exifRaw.Make, exifRaw.Model]
    .filter(Boolean)
    .join(' ')
    .trim() || 'iPhone 12 mini'

  const exif = {
    cameraModel,
    iso: typeof exifRaw.ISO === 'number' ? exifRaw.ISO : 0,
    aperture: typeof exifRaw.FNumber === 'number' ? exifRaw.FNumber : null,
    shutterSpeed: formatShutterSpeed(typeof exifRaw.ExposureTime === 'number' ? exifRaw.ExposureTime : undefined),
    focalLength: typeof exifRaw.FocalLengthIn35mmFormat === 'number' ? exifRaw.FocalLengthIn35mmFormat : null,
    exposureCompensation: typeof exifRaw.ExposureCompensation === 'number' ? exifRaw.ExposureCompensation : null,
  }

  // Preserve the curated manifest location by default.
  // EXIF GPS can be noisy or represent where the phone thinks it was rather than
  // the location story we want to present in the portfolio.
  const location = { ...entry.location }

  // 3. WebP full-res
  const webpPath = join(PUBLIC_IMAGES, `${slug}.webp`)
  await sharp(workPath)
    .rotate() // auto-rotate from EXIF orientation
    .webp({ quality: 85 })
    .toFile(webpPath)
  console.log(`  ✅ WebP full-res`)

  // 4. AVIF full-res
  const avifPath = join(PUBLIC_IMAGES, `${slug}.avif`)
  await sharp(workPath)
    .rotate()
    .avif({ quality: 70, effort: 6 })
    .toFile(avifPath)
  console.log(`  ✅ AVIF full-res`)

  // 5. Thumbnail (400px wide)
  const thumbPath = join(PUBLIC_THUMBS, `${slug}.webp`)
  await sharp(workPath)
    .rotate()
    .resize({ width: 400 })
    .webp({ quality: 72 })
    .toFile(thumbPath)
  console.log(`  ✅ Thumbnail`)

  // 6. OG image (1200×630, attention-crop)
  const ogPath = join(PUBLIC_OG, `${slug}.jpg`)
  await sharp(workPath)
    .rotate()
    .resize(1200, 630, { fit: 'cover', position: 'attention' })
    .jpeg({ quality: 85 })
    .toFile(ogPath)
  console.log(`  ✅ OG image`)

  // 7. Blur placeholder (20px wide, base64)
  const blurBuffer = await sharp(workPath)
    .rotate()
    .resize({ width: 20 })
    .blur(2)
    .webp({ quality: 30 })
    .toBuffer()
  const blurDataURL = `data:image/webp;base64,${blurBuffer.toString('base64')}`
  console.log(`  ✅ Blur placeholder (${blurBuffer.length} bytes)`)

  // 8. Dominant color (1×1 pixel average)
  const { data: pixel } = await sharp(workPath)
    .rotate()
    .resize(1, 1)
    .raw()
    .toBuffer({ resolveWithObject: true })
  const dominantColor = rgbToHex(pixel[0], pixel[1], pixel[2])
  console.log(`  ✅ Dominant color: ${dominantColor}`)

  // 9. Color palette via node-vibrant (run on a small JPEG for compatibility)
  //    node-vibrant does not support WebP; use a temporary JPEG buffer via Sharp
  let palette: string[] = [dominantColor]
  try {
    const jpegBuf = await sharp(workPath)
      .rotate()
      .resize({ width: 150 })
      .jpeg({ quality: 80 })
      .toBuffer()
    const vibrant = Vibrant.from(jpegBuf)
    const swatches = await vibrant.getPalette()
    palette = [
      swatches.Vibrant?.hex,
      swatches.LightVibrant?.hex,
      swatches.DarkVibrant?.hex,
      swatches.Muted?.hex,
      swatches.DarkMuted?.hex,
    ]
      .filter((c): c is string => !!c)
      .slice(0, 5)

    if (palette.length < 5) {
      palette = [...palette, ...Array(5 - palette.length).fill(dominantColor)]
    }
    console.log(`  ✅ Palette: ${palette.join(', ')}`)
  } catch {
    console.warn(`  ⚠️  Palette extraction failed, using dominant color`)
    palette = Array(5).fill(dominantColor)
  }

  // 10. Grid span — use manifest override if provided, else auto-compute
  const gridSpan = entry.gridSpan ?? autoGridSpan(aspectRatio)

  // Cleanup temp TIFF
  try { unlinkSync(tiffPath) } catch { /* ignore */ }

  // 11. Compose final photo object
  return {
    id,
    slug,
    src: `/images/${slug}.webp`,
    avifSrc: `/images/${slug}.avif`,
    thumbnailSrc: `/images/thumbs/${slug}.webp`,
    ogSrc: `/images/og/${slug}.jpg`,
    width,
    height,
    aspectRatio,
    blurDataURL,
    dominantColor,
    title: entry.title,
    description: entry.description,
    date: (exifRaw.DateTimeOriginal instanceof Date
      ? exifRaw.DateTimeOriginal
      : new Date()
    ).toISOString().split('T')[0],
    location,
    exif,
    palette,
    gridSpan,
    ...(entry.audio ? { audio: entry.audio } : {}),
    ...(entry.featured ? { featured: true } : {}),
    ...(entry.tags ? { tags: entry.tags } : {}),
  }
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------
async function main() {
  console.log('🚀  Starting image pipeline...\n')
  console.log(`📁  Source: ${SOURCE_DIR}`)
  console.log(`📁  Output: ${PUBLIC_IMAGES}`)
  console.log(`📄  JSON:   ${OUTPUT_JSON}\n`)

  const results = []

  for (const filename of HEIC_FILES) {
    try {
      const photo = await processImage(filename)
      if (photo) results.push(photo)
    } catch (err) {
      console.error(`\n❌  Failed to process ${filename}:`, err)
      // Attempt cleanup of any stray temp tiff
      const id = basename(filename, '.heic').toLowerCase()
      const tiffPath = getTempTiffPath(id)
      try { unlinkSync(tiffPath) } catch { /* ignore */ }
    }
  }

  // Sort: featured first, then by filename (which preserves approximate chronology)
  results.sort((a, b) => {
    if (a.featured && !b.featured) return -1
    if (!a.featured && b.featured) return 1
    return a.id.localeCompare(b.id)
  })

  const tempOutputJson = join(ROOT, 'data', `photos.${process.pid}.tmp.json`)
  writeFileSync(tempOutputJson, JSON.stringify(results, null, 2))
  renameSync(tempOutputJson, OUTPUT_JSON)
  console.log(`\n✅  Pipeline complete — ${results.length} photos written to data/photos.json`)
}

main().catch((err) => {
  console.error('Pipeline failed:', err)
  process.exit(1)
})
